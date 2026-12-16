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
  createApartmentSchema,
  createTicketSchema,
  inviteAdminSchema,
  updateApartmentSchema,
} from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

const PLANS = [
  { id: "trial", name: "Trial", meta: "30 days · 1 admin", priceLabel: "Free", pricePaise: 0 },
  { id: "standard", name: "Standard", meta: "Billing, complaints, announcements", priceLabel: "₹12 / flat", pricePaise: 1200 },
  { id: "plus", name: "Plus", meta: "Adds events, directory, documents", priceLabel: "₹20 / flat", pricePaise: 2000 },
];

const DEFAULT_AMENITIES = [
  { kind: "gym", name: "Gym", meta: "Open 5 AM to 10 PM", capacity: 12, pricePaise: 0, openTime: "5 AM", closeTime: "10 PM" },
  { kind: "pool", name: "Swimming pool", meta: "Open 6 to 10 AM", capacity: 20, pricePaise: 0, openTime: "6 AM", closeTime: "10 AM" },
  { kind: "court", name: "Courts", meta: "Badminton, tennis", capacity: 4, pricePaise: 0, openTime: "5 PM", closeTime: "10 PM" },
  { kind: "guestRoom", name: "Guest room", meta: "₹800 a night", capacity: 1, pricePaise: 80000, openTime: "", closeTime: "" },
];

const DEFAULT_ROLES: { name: string; permissions: string[] }[] = [
  { name: "Admin", permissions: ["complaint.view", "complaint.manage", "invoice.create", "payment.reconcile", "announcement.create", "event.manage", "resident.manage", "role.manage", "document.manage", "worker.manage"] },
  { name: "Secretary", permissions: ["complaint.view", "complaint.manage", "announcement.create", "resident.manage"] },
  { name: "Treasurer", permissions: ["complaint.view", "invoice.create", "payment.reconcile", "report.finance.view"] },
  { name: "Cultural", permissions: ["announcement.create", "event.manage"] },
];

@Controller("super")
@UseGuards(AuthGuard, RolesGuard)
@Roles("super_admin")
export class SuperAdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("overview")
  async overview(): Promise<{ overview: unknown }> {
    const [apartments, users, admins, tickets, flats, payments] = await Promise.all([
      this.prisma.apartment.findMany({ include: { _count: { select: { flats: true, users: true } } } }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: { in: ["admin", "super_admin"] }, status: { not: "suspended" } } }),
      this.prisma.supportTicket.findMany({ where: { status: "open" } }),
      this.prisma.flat.count(),
      this.prisma.payment.findMany({ where: { status: "succeeded" } }),
    ]);
    const mrrPaise = apartments.reduce((sum, apt) => {
      const rate = apt.plan === "Plus" ? 2000 : apt.plan === "Standard" ? 1200 : 0;
      return sum + rate * apt._count.flats;
    }, 0);
    const now = new Date();
    const collection: { month: string; value: number }[] = [];
    for (let i = 4; i >= 0; i -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const value = payments
        .filter((p) => p.createdAt >= start && p.createdAt < end)
        .reduce((sum, p) => sum + p.amountPaise, 0);
      collection.push({ month: start.toLocaleString("en-US", { month: "short" }), value });
    }
    return {
      overview: {
        apartments: apartments.length,
        activeApartments: apartments.filter((a) => a.status === "active").length,
        users,
        admins,
        openTickets: tickets.length,
        flats,
        mrrPaise,
        collection,
      },
    };
  }

  /* -------------------------------- apartments -------------------------------- */

  @Get("apartments")
  async apartments(): Promise<{ apartments: unknown[] }> {
    const apartments = await this.prisma.apartment.findMany({
      include: { _count: { select: { flats: true, users: true, towers: true } } },
      orderBy: { createdAt: "asc" },
    });
    return { apartments };
  }

  @Get("apartments/:id")
  async apartment(@Param("id") id: string): Promise<{ apartment: unknown }> {
    const apartment = await this.prisma.apartment.findUnique({
      where: { id },
      include: { towers: true, _count: { select: { flats: true, users: true } } },
    });
    if (!apartment) throw new NotFoundException({ code: "not_found", message: "Community not found." });
    return { apartment };
  }

  @Post("apartments")
  async createApartment(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ apartment: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createApartmentSchema, body);
    const inviteCode =
      (input.inviteCode ?? (input.name.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 12) || "COMMUNITY")) +
      (input.inviteCode ? "" : Math.floor(Math.random() * 90 + 10).toString());
    const existing = await this.prisma.apartment.findUnique({ where: { inviteCode } });
    if (existing) throw new BadRequestException({ code: "invite_code_taken", message: "This invite code is already used." });

    const apartment = await this.prisma.apartment.create({
      data: {
        name: input.name,
        city: input.city,
        inviteCode,
        addressLine1: input.addressLine1 ?? null,
        state: input.state ?? null,
        pincode: input.pincode ?? null,
        contactPhone: input.contactPhone ?? null,
        contactEmail: input.contactEmail ?? null,
        plan: input.plan,
        status: input.plan === "Trial" ? "trial" : "onboarding",
        planRenewsAt: input.plan === "Trial" ? new Date(Date.now() + 30 * 86400000) : null,
        amenities: { create: DEFAULT_AMENITIES },
        roles: { create: DEFAULT_ROLES },
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: apartment.id,
      actorId: user.id,
      actorName: user.name,
      action: "apartment.created",
      entityType: "Apartment",
      entityId: apartment.id,
      meta: apartment.name,
    });
    return { apartment };
  }

  @Patch("apartments/:id")
  async updateApartment(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ apartment: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateApartmentSchema, body);
    const existing = await this.prisma.apartment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Community not found." });
    const apartment = await this.prisma.apartment.update({
      where: { id },
      data: {
        ...input,
        ...(input.planRenewsAt ? { planRenewsAt: new Date(input.planRenewsAt) } : {}),
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: apartment.id,
      actorId: user.id,
      actorName: user.name,
      action: "subscription.changed",
      entityType: "Apartment",
      entityId: apartment.id,
      meta: `${existing.plan} -> ${apartment.plan}`,
    });
    return { apartment };
  }

  /* ----------------------------------- admins --------------------------------- */

  @Get("admins")
  async admins(): Promise<{ admins: unknown[] }> {
    const admins = await this.prisma.user.findMany({
      where: { role: { in: ["admin", "super_admin"] } },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        apartment: { select: { id: true, name: true, city: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { admins };
  }

  @Post("admins")
  async inviteAdmin(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ admin: unknown }> {
    const user = currentUser(request);
    const input = parseBody(inviteAdminSchema, body);
    const apartment = await this.prisma.apartment.findUnique({ where: { id: input.apartmentId } });
    if (!apartment) throw new BadRequestException({ code: "apartment_not_found", message: "Pick a valid community." });
    const email = input.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException({ code: "email_taken", message: "This email already has an account." });
    const base = email.split("@")[0]?.replace(/[^a-z0-9._-]/g, "").slice(0, 20) || "admin";
    let username = base;
    const taken = await this.prisma.user.findUnique({ where: { username } });
    if (taken) username = `${base}-${Math.floor(Math.random() * 900 + 100)}`;

    const admin = await this.prisma.user.create({
      data: {
        name: input.name,
        email,
        username,
        phone: input.phone ?? null,
        whatsapp: input.phone ?? "",
        role: "admin",
        status: "invited",
        apartmentId: apartment.id,
      },
      select: { id: true, name: true, email: true, role: true, status: true, apartment: { select: { id: true, name: true } } },
    });
    await writeAudit(this.prisma, {
      apartmentId: apartment.id,
      actorId: user.id,
      actorName: user.name,
      action: "admin.invited",
      entityType: "User",
      entityId: admin.id,
      meta: email,
    });
    return { admin };
  }

  @Patch("admins/:id")
  async updateAdmin(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: { status?: string; apartmentId?: string }): Promise<{ admin: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Admin not found." });
    const allowed = ["active", "invited", "suspended", "locked"];
    if (body?.status && !allowed.includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid status." });
    }
    const admin = await this.prisma.user.update({
      where: { id },
      data: {
        ...(body?.status ? { status: body.status } : {}),
        ...(body?.apartmentId ? { apartmentId: body.apartmentId } : {}),
      },
      select: { id: true, name: true, email: true, role: true, status: true, apartment: { select: { id: true, name: true } } },
    });
    await writeAudit(this.prisma, {
      apartmentId: admin.apartment.id,
      actorId: user.id,
      actorName: user.name,
      action: "admin.updated",
      entityType: "User",
      entityId: id,
    });
    return { admin };
  }

  @Delete("admins/:id")
  async removeAdmin(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Admin not found." });
    if (existing.id === user.id) {
      throw new BadRequestException({ code: "cannot_remove_self", message: "You cannot remove your own account." });
    }
    await this.prisma.user.update({ where: { id }, data: { status: "suspended" } });
    await writeAudit(this.prisma, {
      apartmentId: existing.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "admin.removed",
      entityType: "User",
      entityId: id,
    });
    return { ok: true };
  }

  /* ------------------------------------ users --------------------------------- */

  @Get("users")
  async users(@Query("q") q?: string): Promise<{ users: unknown[] }> {
    const users = await this.prisma.user.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { username: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ],
          }
        : {},
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        apartment: { select: { id: true, name: true, city: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    return { users };
  }

  @Patch("users/:id")
  async updateUser(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: { status?: string }): Promise<{ user: unknown }> {
    const actor = currentUser(request);
    const allowed = ["active", "invited", "suspended", "locked", "pending"];
    if (!body?.status || !allowed.includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid user status." });
    }
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "User not found." });
    const user = await this.prisma.user.update({
      where: { id },
      data: { status: body.status },
      select: { id: true, name: true, email: true, role: true, status: true },
    });
    await writeAudit(this.prisma, {
      apartmentId: existing.apartmentId,
      actorId: actor.id,
      actorName: actor.name,
      action: "user.status.changed",
      entityType: "User",
      entityId: id,
      meta: `${existing.status} -> ${body.status}`,
    });
    return { user };
  }

  /* ------------------------------------ plans --------------------------------- */

  @Get("plans")
  plans(): { plans: unknown[] } {
    return { plans: PLANS };
  }

  /* ---------------------------------- support --------------------------------- */

  @Get("tickets")
  async tickets(@Query("status") status?: string): Promise<{ tickets: unknown[] }> {
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    const tickets = await this.prisma.supportTicket.findMany({
      where,
      include: { apartment: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { tickets };
  }

  @Post("tickets")
  async createTicket(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ ticket: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createTicketSchema, body);
    const apartment = input.apartmentId ? await this.prisma.apartment.findUnique({ where: { id: input.apartmentId } }) : null;
    const count = await this.prisma.supportTicket.count();
    const ticket = await this.prisma.supportTicket.create({
      data: {
        code: `SUP-${310 + count + 1}`,
        apartmentId: apartment?.id ?? null,
        apartmentName: apartment?.name ?? "",
        userId: user.id,
        title: input.title,
        tag: input.tag,
      },
    });
    return { ticket };
  }

  @Patch("tickets/:id")
  async updateTicket(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: { status?: string; tag?: string }): Promise<{ ticket: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Ticket not found." });
    if (body?.status && !["open", "closed", "in_progress"].includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid ticket status." });
    }
    if (body?.tag && !["High", "Medium", "Low"].includes(body.tag)) {
      throw new BadRequestException({ code: "bad_tag", message: "Pick a valid ticket priority." });
    }
    const ticket = await this.prisma.supportTicket.update({
      where: { id },
      data: { ...(body?.status ? { status: body.status } : {}), ...(body?.tag ? { tag: body.tag } : {}) },
    });
    await writeAudit(this.prisma, {
      apartmentId: existing.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "support.ticket.updated",
      entityType: "SupportTicket",
      entityId: id,
    });
    return { ticket };
  }

  /* ---------------------------------- workers --------------------------------- */

  @Get("worker-reports")
  async workerReports(): Promise<{ reports: unknown[] }> {
    const reports = await this.prisma.workerReport.findMany({
      include: { worker: { select: { id: true, name: true, job: true, phone: true, apartmentId: true } }, user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { reports };
  }

  @Patch("worker-reports/:id")
  async updateWorkerReport(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: { status?: string }): Promise<{ report: unknown }> {
    const user = currentUser(request);
    if (!body?.status || !["open", "reviewed", "closed"].includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid report status." });
    }
    const existing = await this.prisma.workerReport.findUnique({ where: { id }, include: { worker: true } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Report not found." });
    const report = await this.prisma.workerReport.update({
      where: { id },
      data: {
        status: body.status,
        ...(body.status === "closed" && existing.worker.status === "review" ? {} : {}),
      },
    });
    if (body.status === "closed") {
      await this.prisma.workerListing.updateMany({ where: { id: existing.workerId, status: "review" }, data: { status: "active" } });
    }
    await writeAudit(this.prisma, {
      apartmentId: existing.worker.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "worker.report.updated",
      entityType: "WorkerReport",
      entityId: id,
      meta: body.status,
    });
    return { report };
  }

  /* ---------------------------------- reports --------------------------------- */

  @Get("reports")
  async reports(): Promise<{ reports: unknown }> {
    const apartments = await this.prisma.apartment.findMany({
      include: { _count: { select: { flats: true, users: true } } },
      orderBy: { name: "asc" },
    });
    const payments = await this.prisma.payment.findMany({ where: { status: "succeeded" } });
    const now = new Date();
    const collection: { month: string; value: number }[] = [];
    for (let i = 4; i >= 0; i -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      collection.push({
        month: start.toLocaleString("en-US", { month: "short" }),
        value: payments.filter((p) => p.createdAt >= start && p.createdAt < end).reduce((sum, p) => sum + p.amountPaise, 0),
      });
    }
    return {
      reports: {
        apartments: apartments.map((apt) => ({
          id: apt.id,
          name: apt.name,
          city: apt.city,
          plan: apt.plan,
          status: apt.status,
          planRenewsAt: apt.planRenewsAt,
          flats: apt._count.flats,
          users: apt._count.users,
          meta: `${apt.plan} · ${apt.city} · ${apt._count.flats} flats`,
        })),
        collection,
        totalCollectedPaise: payments.reduce((sum, p) => sum + p.amountPaise, 0),
      },
    };
  }

  /* ----------------------------------- audit ---------------------------------- */

  @Get("audit")
  async audit(@Query("apartmentId") apartmentId?: string): Promise<{ entries: unknown[] }> {
    const entries = await this.prisma.auditLog.findMany({
      where: apartmentId ? { apartmentId } : {},
      include: { apartment: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { entries };
  }
}
