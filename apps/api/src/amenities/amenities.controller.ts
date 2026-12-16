import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { createBookingSchema, updateAmenitySchema } from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, notify, writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

const DEFAULT_AMENITIES = [
  { kind: "gym", name: "Gym", meta: "Open 5 AM to 10 PM", capacity: 12, pricePaise: 0, openTime: "5 AM", closeTime: "10 PM" },
  { kind: "pool", name: "Swimming pool", meta: "Open 6 to 10 AM", capacity: 20, pricePaise: 0, openTime: "6 AM", closeTime: "10 AM" },
  { kind: "court", name: "Courts", meta: "Badminton, tennis", capacity: 4, pricePaise: 0, openTime: "5 PM", closeTime: "10 PM" },
  { kind: "guestRoom", name: "Guest room", meta: "₹800 a night", capacity: 1, pricePaise: 80000, openTime: "", closeTime: "" },
];

@Controller("amenities")
@UseGuards(AuthGuard, RolesGuard)
export class AmenitiesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ amenities: unknown[] }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    let amenities = await this.prisma.amenity.findMany({ where: { apartmentId: aptId }, orderBy: { name: "asc" } });
    if (amenities.length === 0) {
      await this.prisma.amenity.createMany({
        data: DEFAULT_AMENITIES.map((item) => ({ ...item, apartmentId: aptId })),
        skipDuplicates: true,
      });
      amenities = await this.prisma.amenity.findMany({ where: { apartmentId: aptId }, orderBy: { name: "asc" } });
    }
    return { amenities };
  }

  @Patch(":kind")
  @Roles("admin", "super_admin")
  async update(@Req() request: AuthedRequest, @Param("kind") kind: string, @Body() body: unknown): Promise<{ amenity: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateAmenitySchema, body);
    const existing = await this.prisma.amenity.findUnique({
      where: { apartmentId_kind: { apartmentId: user.apartmentId, kind } },
    });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Amenity not found." });
    const amenity = await this.prisma.amenity.update({ where: { id: existing.id }, data: input });
    return { amenity };
  }

  @Get("bookings")
  async bookings(
    @Req() request: AuthedRequest,
    @Query("date") dateLabel?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ bookings: unknown[] }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (!manager) where.userId = user.id;
    if (dateLabel) where.dateLabel = dateLabel;
    const bookings = await this.prisma.amenityBooking.findMany({
      where,
      include: { user: { select: { id: true, name: true, flat: { select: { number: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { bookings };
  }

  @Post("bookings")
  async book(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ booking: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createBookingSchema, body);

    const amenity = await this.prisma.amenity.findUnique({
      where: { apartmentId_kind: { apartmentId: user.apartmentId, kind: input.kind } },
    });
    const capacity = amenity?.capacity ?? 12;
    const name = input.name || amenity?.name || input.kind;

    if (input.kind !== "guestRoom") {
      const already = await this.prisma.amenityBooking.findFirst({
        where: {
          apartmentId: user.apartmentId,
          userId: user.id,
          kind: input.kind,
          dateLabel: input.dateLabel,
          slot: input.slot,
          status: "confirmed",
        },
      });
      if (already) throw new BadRequestException({ code: "already_booked", message: "You already booked this slot." });
    }

    const taken = await this.prisma.amenityBooking.count({
      where: {
        apartmentId: user.apartmentId,
        kind: input.kind,
        dateLabel: input.dateLabel,
        slot: input.slot,
        status: "confirmed",
      },
    });
    if (taken >= capacity) {
      throw new BadRequestException({ code: "slot_full", message: "This slot is full. Pick another slot." });
    }

    const amountPaise = input.amountPaise ?? (input.kind === "guestRoom" ? (amenity?.pricePaise ?? 80000) : 0);
    const booking = await this.prisma.amenityBooking.create({
      data: {
        apartmentId: user.apartmentId,
        userId: user.id,
        kind: input.kind,
        name,
        dateLabel: input.dateLabel,
        slot: input.slot,
        players: input.players,
        status: input.kind === "guestRoom" ? "pending" : "confirmed",
        amountPaise,
      },
    });
    if (input.kind === "guestRoom") {
      await notify(this.prisma, {
        apartmentId: user.apartmentId,
        title: "Guest room request",
        text: `${user.name} requested ${name} on ${input.dateLabel}`,
        icon: "key",
        tone: "#B7A5FF",
      });
    }
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "booking.created",
      entityType: "AmenityBooking",
      entityId: booking.id,
      meta: `${input.kind} ${input.dateLabel} ${input.slot}`,
    });
    return { booking };
  }

  @Post("bookings/:id/cancel")
  async cancel(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ booking: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.amenityBooking.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Booking not found." });
    }
    const manager = user.role === "admin" || user.role === "super_admin";
    if (!manager && existing.userId !== user.id) {
      throw new NotFoundException({ code: "not_found", message: "Booking not found." });
    }
    const booking = await this.prisma.amenityBooking.update({ where: { id }, data: { status: "cancelled" } });
    return { booking };
  }

  @Patch("bookings/:id")
  @Roles("admin", "super_admin")
  async decide(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: { status?: string }): Promise<{ booking: unknown }> {
    const user = currentUser(request);
    if (!body?.status || !["confirmed", "cancelled", "pending"].includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid booking status." });
    }
    const existing = await this.prisma.amenityBooking.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Booking not found." });
    }
    const booking = await this.prisma.amenityBooking.update({ where: { id }, data: { status: body.status } });
    if (body.status !== "pending") {
      await notify(this.prisma, {
        apartmentId: existing.apartmentId,
        userId: existing.userId,
        title: "Booking update",
        text: `${existing.name} is ${body.status}`,
        icon: "ticket",
        tone: "#B7A5FF",
      });
    }
    return { booking };
  }
}
