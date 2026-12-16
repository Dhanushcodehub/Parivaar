import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  createAnnouncementSchema,
  createDocumentSchema,
  createEventSchema,
  registerEventSchema,
} from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, writeAudit, notify } from "../common/helpers";
import { parseBody, randomDigits } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class CommunityController {
  constructor(private readonly prisma: PrismaService) {}

  /* ------------------------------- announcements ------------------------------ */

  @Get("announcements")
  async announcements(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ announcements: unknown[] }> {
    const user = currentUser(request);
    const announcements = await this.prisma.announcement.findMany({
      where: { apartmentId: apartmentScope(user, { apartmentId }) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { announcements };
  }

  @Post("announcements")
  @Roles("admin", "super_admin")
  async createAnnouncement(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ announcement: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createAnnouncementSchema, body);
    const announcement = await this.prisma.announcement.create({
      data: {
        apartmentId: user.apartmentId,
        title: input.title,
        body: input.body,
        tag: input.tag || (input.audienceScope === "apartment" ? "Announcement" : "Notice"),
        audienceScope: input.audienceScope,
        residentType: input.residentType,
        authorName: `${user.name} · ${user.apartment.name}`,
        bg: input.bg,
      },
    });
    await notify(this.prisma, {
      apartmentId: user.apartmentId,
      title: "Announcement",
      text: input.title,
      icon: "megaphone",
      tone: "#FF6A33",
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "announcement.published",
      entityType: "Announcement",
      entityId: announcement.id,
    });
    return { announcement };
  }

  @Delete("announcements/:id")
  @Roles("admin", "super_admin")
  async deleteAnnouncement(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.announcement.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Announcement not found." });
    }
    await this.prisma.announcement.delete({ where: { id } });
    return { ok: true };
  }

  /* ---------------------------------- events ---------------------------------- */

  @Get("events")
  async events(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ events: unknown[] }> {
    const user = currentUser(request);
    const events = await this.prisma.communityEvent.findMany({
      where: { apartmentId: apartmentScope(user, { apartmentId }) },
      include: { registrations: { where: { userId: user.id }, select: { id: true, people: true, code: true, status: true } } },
      orderBy: { startsAt: "asc" },
      take: 100,
    });
    return { events };
  }

  @Get("events/:id")
  async event(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ event: unknown }> {
    const user = currentUser(request);
    const event = await this.prisma.communityEvent.findFirst({
      where: { OR: [{ id }, { title: id }] },
      include: {
        registrations: {
          where: { status: "confirmed" },
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
    if (!event || event.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Event not found." });
    }
    return { event };
  }

  @Post("events")
  @Roles("admin", "super_admin")
  async createEvent(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ event: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createEventSchema, body);
    const startsAt = new Date(input.startsAt);
    const endsAt = input.endsAt ? new Date(input.endsAt) : null;
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException({ code: "bad_date", message: "Pick a valid event date." });
    }
    const event = await this.prisma.communityEvent.create({
      data: {
        apartmentId: user.apartmentId,
        title: input.title,
        description: input.description,
        dateLabel: input.dateLabel,
        timeLabel: input.timeLabel,
        place: input.place,
        startsAt,
        endsAt: endsAt && !Number.isNaN(endsAt.getTime()) ? endsAt : null,
        capacity: input.capacity,
        bg: input.bg,
      },
    });
    await notify(this.prisma, {
      apartmentId: user.apartmentId,
      title: "New event",
      text: `${input.title} · ${input.dateLabel}`,
      icon: "calendar",
      tone: "#FFC45C",
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "event.created",
      entityType: "CommunityEvent",
      entityId: event.id,
    });
    return { event };
  }

  @Patch("events/:id")
  @Roles("admin", "super_admin")
  async updateEvent(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: { status?: string; capacity?: number; description?: string; place?: string },
  ): Promise<{ event: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.communityEvent.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Event not found." });
    }
    const allowed = ["draft", "published", "cancelled", "completed"];
    if (body?.status && !allowed.includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid event status." });
    }
    const event = await this.prisma.communityEvent.update({
      where: { id },
      data: {
        ...(body?.status ? { status: body.status } : {}),
        ...(typeof body?.capacity === "number" && body.capacity > 0 ? { capacity: body.capacity } : {}),
        ...(body?.description !== undefined ? { description: body.description } : {}),
        ...(body?.place ? { place: body.place } : {}),
      },
    });
    return { event };
  }

  @Delete("events/:id")
  @Roles("admin", "super_admin")
  async deleteEvent(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.communityEvent.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Event not found." });
    }
    await this.prisma.communityEvent.delete({ where: { id } });
    return { ok: true };
  }

  @Post("events/:id/register")
  async register(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ registration: unknown; goingCount: number }> {
    const user = currentUser(request);
    const input = parseBody(registerEventSchema, body);
    const event = await this.prisma.communityEvent.findUnique({ where: { id } });
    if (!event || event.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Event not found." });
    }
    if (event.status === "cancelled" || event.status === "completed") {
      throw new BadRequestException({ code: "event_closed", message: "This event is closed." });
    }
    if (event.goingCount + input.people > event.capacity) {
      throw new BadRequestException({ code: "event_full", message: "Not enough seats left in this event." });
    }
    const existing = await this.prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId: event.id, userId: user.id } },
    });
    if (existing && existing.status === "confirmed") {
      throw new BadRequestException({ code: "already_registered", message: "You are already registered." });
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const registration = existing
        ? await tx.eventRegistration.update({
            where: { id: existing.id },
            data: { status: "confirmed", people: input.people, note: input.note },
          })
        : await tx.eventRegistration.create({
            data: {
              eventId: event.id,
              userId: user.id,
              people: input.people,
              note: input.note,
              code: `EV-${200 + randomDigits(2).length + Math.floor(Math.random() * 700)}-${randomDigits(2)}`,
            },
          });
      const updatedEvent = await tx.communityEvent.update({
        where: { id: event.id },
        data: { goingCount: { increment: input.people } },
      });
      return { registration, updatedEvent };
    });

    return { registration: result.registration, goingCount: result.updatedEvent.goingCount };
  }

  @Delete("events/:id/register")
  async cancelRegistration(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId: id, userId: user.id } },
    });
    if (!existing || existing.eventId !== id || existing.status !== "confirmed") {
      throw new NotFoundException({ code: "not_registered", message: "You are not registered." });
    }
    await this.prisma.$transaction([
      this.prisma.eventRegistration.update({ where: { id: existing.id }, data: { status: "cancelled" } }),
      this.prisma.communityEvent.update({
        where: { id },
        data: { goingCount: { decrement: existing.people } },
      }),
    ]);
    return { ok: true };
  }

  /* --------------------------------- documents -------------------------------- */

  @Get("documents")
  async documents(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ documents: unknown[] }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const documents = await this.prisma.apartmentDocument.findMany({
      where: {
        apartmentId: apartmentScope(user, { apartmentId }),
        ...(manager ? {} : { access: { in: ["All", "Residents", "Members"] } }),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { documents };
  }

  @Post("documents")
  @Roles("admin", "super_admin")
  async createDocument(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ document: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createDocumentSchema, body);
    const document = await this.prisma.apartmentDocument.create({
      data: {
        apartmentId: user.apartmentId,
        name: input.name,
        meta: input.meta || `v1 · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`,
        category: input.category,
        access: input.access,
        tone: input.tone,
        fileUrl: input.fileUrl ?? null,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "document.uploaded",
      entityType: "ApartmentDocument",
      entityId: document.id,
    });
    return { document };
  }

  @Delete("documents/:id")
  @Roles("admin", "super_admin")
  async deleteDocument(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.apartmentDocument.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Document not found." });
    }
    await this.prisma.apartmentDocument.delete({ where: { id } });
    return { ok: true };
  }
}
