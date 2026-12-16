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
  createFamilySchema,
  createLostFoundSchema,
  createTicketSchema,
  createVisitorSchema,
  updateLostFoundSchema,
  updateProfileSchema,
  updateSettingsSchema,
} from "@parivaar/validation";

import { AuthGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, residentFlatLabel, writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("me")
  async me(@Req() request: AuthedRequest): Promise<{ user: unknown }> {
    const user = currentUser(request);
    const fresh = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: { apartment: true, flat: true },
    });
    if (!fresh) throw new NotFoundException({ code: "user_not_found", message: "Account not found." });
    const { passwordHash: _passwordHash, authId: _authId, ...safe } = fresh;
    return { user: { ...safe, apartment: { id: fresh.apartment.id, name: fresh.apartment.name, city: fresh.apartment.city } } };
  }

  @Patch("me")
  async updateMe(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ user: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateProfileSchema, body);
    if (input.username) {
      const taken = await this.prisma.user.findUnique({ where: { username: input.username.toLowerCase() } });
      if (taken && taken.id !== user.id) {
        throw new BadRequestException({ code: "username_taken", message: "This username is already used." });
      }
    }
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.username ? { username: input.username.toLowerCase() } : {}),
      },
      select: { id: true, name: true, username: true, email: true, phone: true, role: true, status: true },
    });
    return { user: updated };
  }

  @Patch("me/settings")
  async updateSettings(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ settings: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateSettingsSchema, body);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: input,
      select: { pushAlerts: true, whatsappUpdates: true, language: true, showPhone: true, privacy: true },
    });
    return { settings: updated };
  }

  @Get("me/flats")
  async myFlats(@Req() request: AuthedRequest): Promise<{ flats: unknown[] }> {
    const user = currentUser(request);
    const flats = await this.prisma.flat.findMany({
      where: { apartmentId: user.apartmentId },
      include: { tower: true, users: { select: { id: true, name: true, role: true } } },
      orderBy: { number: "asc" },
    });
    const mine = flats.filter((flat) => flat.users.some((u) => u.id === user.id));
    return { flats: mine.length > 0 ? mine : flats.slice(0, 3) };
  }

  /* ------------------------------- notifications ------------------------------ */

  @Get("notifications")
  async notifications(@Req() request: AuthedRequest): Promise<{ notifications: unknown[] }> {
    const user = currentUser(request);
    const items = await this.prisma.notification.findMany({
      where: {
        apartmentId: user.apartmentId,
        OR: [{ userId: null }, { userId: user.id }],
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { notifications: items };
  }

  @Post("notifications/read-all")
  async readAll(@Req() request: AuthedRequest): Promise<{ ok: true }> {
    const user = currentUser(request);
    await this.prisma.notification.updateMany({
      where: { apartmentId: user.apartmentId, OR: [{ userId: null }, { userId: user.id }], read: false },
      data: { read: true },
    });
    return { ok: true };
  }

  @Post("notifications/:id/read")
  async readOne(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    await this.prisma.notification.updateMany({
      where: { id, apartmentId: user.apartmentId },
      data: { read: true },
    });
    return { ok: true };
  }

  /* --------------------------------- visitors -------------------------------- */

  @Get("visitors")
  async visitors(@Req() request: AuthedRequest): Promise<{ visitors: unknown[] }> {
    const user = currentUser(request);
    const where =
      user.role === "admin" || user.role === "super_admin"
        ? { apartmentId: apartmentScope(user) }
        : { apartmentId: user.apartmentId, userId: user.id };
    const visitors = await this.prisma.visitor.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 });
    return { visitors };
  }

  @Post("visitors")
  async createVisitor(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ visitor: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createVisitorSchema, body);
    const visitor = await this.prisma.visitor.create({
      data: {
        apartmentId: user.apartmentId,
        userId: user.id,
        name: input.name,
        type: input.type,
        flatLabel: input.flatLabel || residentFlatLabel(user),
        status: input.type === "Guest" ? "Approved" : "Expected",
        expectedAt: input.expectedAt ? new Date(input.expectedAt) : null,
      },
    });
    return { visitor };
  }

  @Patch("visitors/:id")
  async updateVisitor(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: { status?: string },
  ): Promise<{ visitor: unknown }> {
    const user = currentUser(request);
    const allowed = ["Approved", "Inside", "Expected", "Exited", "Denied"];
    if (!body?.status || !allowed.includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid visitor status." });
    }
    const existing = await this.prisma.visitor.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Visitor not found." });
    }
    const visitor = await this.prisma.visitor.update({ where: { id }, data: { status: body.status } });
    return { visitor };
  }

  /* ---------------------------------- family ---------------------------------- */

  @Get("family")
  async family(@Req() request: AuthedRequest): Promise<{ family: unknown[] }> {
    const user = currentUser(request);
    const family = await this.prisma.familyMember.findMany({
      where: { apartmentId: user.apartmentId, userId: user.id },
      orderBy: { createdAt: "asc" },
    });
    return { family };
  }

  @Post("family")
  async addFamily(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ member: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createFamilySchema, body);
    const member = await this.prisma.familyMember.create({
      data: {
        apartmentId: user.apartmentId,
        userId: user.id,
        name: input.name,
        relation: input.relation,
        flatLabel: input.flatLabel || residentFlatLabel(user),
        tone: input.tone,
      },
    });
    return { member };
  }

  @Delete("family/:id")
  async removeFamily(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.familyMember.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Family member not found." });
    }
    if (existing.userId !== user.id && user.role !== "admin" && user.role !== "super_admin") {
      throw new BadRequestException({ code: "forbidden", message: "Only you can remove a family member." });
    }
    await this.prisma.familyMember.delete({ where: { id } });
    return { ok: true };
  }

  /* ------------------------------- lost and found ------------------------------ */

  @Get("lostfound")
  async lostFound(@Req() request: AuthedRequest, @Query("type") type?: string): Promise<{ items: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user), status: { not: "hidden" } };
    if (type === "Lost" || type === "Found") where.type = type;
    const items = await this.prisma.lostFoundItem.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 });
    return { items };
  }

  @Get("lostfound/:id")
  async lostFoundItem(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ item: unknown }> {
    const user = currentUser(request);
    const item = await this.prisma.lostFoundItem.findUnique({ where: { id } });
    if (!item || item.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Item not found." });
    }
    return { item };
  }

  @Post("lostfound")
  async createLostFound(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ item: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createLostFoundSchema, body);
    const item = await this.prisma.lostFoundItem.create({
      data: {
        apartmentId: user.apartmentId,
        userId: user.id,
        title: input.title,
        type: input.type,
        place: input.place,
        detail: input.detail,
        heldAt: input.heldAt ?? (input.type === "Found" ? "Security office, Gate 1" : null),
        contactName: input.type === "Found" ? user.name : undefined,
      },
    });
    return { item };
  }

  @Patch("lostfound/:id")
  async updateLostFound(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<{ item: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateLostFoundSchema, body);
    const existing = await this.prisma.lostFoundItem.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Item not found." });
    }
    const manager = user.role === "admin" || user.role === "super_admin";
    if (!manager && existing.userId !== user.id) {
      throw new BadRequestException({ code: "forbidden", message: "Only the poster or an admin can change this." });
    }
    if ((input.status === "verify" || input.status === "hidden") && !manager) {
      throw new BadRequestException({ code: "forbidden", message: "Only an admin can verify or hide an item." });
    }
    const item = await this.prisma.lostFoundItem.update({
      where: { id },
      data: { ...(input.status ? { status: input.status } : {}) },
    });
    return { item };
  }

  /* --------------------------------- support ---------------------------------- */

  @Post("support/tickets")
  async createTicket(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ ticket: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createTicketSchema, body);
    const count = await this.prisma.supportTicket.count();
    const ticket = await this.prisma.supportTicket.create({
      data: {
        code: `SUP-${310 + count + 1}`,
        apartmentId: user.apartmentId,
        apartmentName: user.apartment.name,
        userId: user.id,
        title: input.title,
        tag: input.tag,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "support.ticket.created",
      entityType: "SupportTicket",
      entityId: ticket.id,
    });
    return { ticket };
  }
}
