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
  committeeMemberSchema,
  createFlatSchema,
  createTowerSchema,
  inviteResidentSchema,
  roleSchema,
  updateApartmentSchema,
  updateResidentSchema,
  updateRoleSchema,
} from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, notify, writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("admin")
@UseGuards(AuthGuard, RolesGuard)
@Roles("admin", "super_admin")
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("overview")
  async overview(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ overview: unknown }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    const [residents, complaints, invoices, parcels, events, bookings, staff, pendingResidents] = await Promise.all([
      this.prisma.user.count({ where: { apartmentId: aptId, status: "active" } }),
      this.prisma.complaint.findMany({ where: { apartmentId: aptId }, select: { status: true, createdAt: true, resolvedAt: true } }),
      this.prisma.invoice.findMany({ where: { apartmentId: aptId }, select: { amountPaise: true, paidPaise: true, status: true } }),
      this.prisma.parcel.count({ where: { apartmentId: aptId, status: "waiting" } }),
      this.prisma.communityEvent.count({ where: { apartmentId: aptId, status: "published", startsAt: { gte: new Date() } } }),
      this.prisma.amenityBooking.count({ where: { apartmentId: aptId, status: "pending" } }),
      this.prisma.dailyStaff.count({ where: { apartmentId: aptId, active: true } }),
      this.prisma.user.count({ where: { apartmentId: aptId, status: "pending" } }),
    ]);
    const openComplaints = complaints.filter((c) => c.status !== "Resolved" && c.status !== "Closed").length;
    const resolved = complaints.filter((c) => c.status === "Resolved" || c.status === "Closed");
    const avgDays =
      resolved.length === 0
        ? 0
        : resolved.reduce((sum, c) => sum + ((c.resolvedAt ?? c.createdAt).getTime() - c.createdAt.getTime()) / 86400000, 0) /
          resolved.length;
    const billed = invoices.reduce((sum, i) => sum + i.amountPaise, 0);
    const collected = invoices.reduce((sum, i) => sum + i.paidPaise, 0);
    const dues = invoices.reduce((sum, i) => sum + Math.max(0, i.amountPaise - i.paidPaise), 0);

    return {
      overview: {
        residents,
        openComplaints,
        resolvedComplaints: resolved.length,
        totalComplaints: complaints.length,
        collectionPercent: billed === 0 ? 0 : Math.round((collected / billed) * 100),
        duesPaise: dues,
        billedPaise: billed,
        collectedPaise: collected,
        parcelsWaiting: parcels,
        upcomingEvents: events,
        pendingBookings: bookings,
        staffCount: staff,
        pendingResidents,
        avgResolutionDays: Math.round(avgDays * 10) / 10,
      },
    };
  }

  /* --------------------------------- residents -------------------------------- */

  @Get("residents")
  async residents(
    @Req() request: AuthedRequest,
    @Query("status") status?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ residents: unknown[] }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    const where: Record<string, unknown> = { apartmentId: aptId };
    if (status) where.status = status;
    const residents = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        flat: { select: { id: true, number: true, floor: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 300,
    });
    return { residents };
  }

  @Post("residents/invite")
  async invite(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ resident: unknown }> {
    const user = currentUser(request);
    const input = parseBody(inviteResidentSchema, body);
    const email = input.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException({ code: "email_taken", message: "This email already has an account." });

    const base = email.split("@")[0]?.replace(/[^a-z0-9._-]/g, "").slice(0, 20) || "resident";
    let username = base;
    const taken = await this.prisma.user.findUnique({ where: { username } });
    if (taken) username = `${base}-${Math.floor(Math.random() * 900 + 100)}`;
    const flat = input.flatLabel
      ? await this.prisma.flat.findFirst({ where: { apartmentId: user.apartmentId, number: input.flatLabel } })
      : null;

    const resident = await this.prisma.user.create({
      data: {
        name: input.name,
        email,
        username,
        phone: input.phone ?? null,
        whatsapp: input.phone ?? "",
        role: input.role,
        status: "invited",
        apartmentId: user.apartmentId,
        flatId: flat?.id ?? null,
      },
      select: { id: true, name: true, email: true, role: true, status: true },
    });
    await notify(this.prisma, {
      apartmentId: user.apartmentId,
      title: "Resident invited",
      text: input.name,
      icon: "user",
      tone: "#ACCBFF",
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "resident.invited",
      entityType: "User",
      entityId: resident.id,
      meta: email,
    });
    return { resident };
  }

  @Post("residents/:id/approve")
  async approve(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ resident: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Resident not found." });
    }
    const resident = await this.prisma.user.update({
      where: { id },
      data: { status: "active" },
      select: { id: true, name: true, email: true, role: true, status: true },
    });
    await notify(this.prisma, {
      apartmentId: user.apartmentId,
      userId: id,
      title: "Welcome to the community",
      text: "Your account is approved.",
      icon: "check",
      tone: "#CDEB6C",
    });
    return { resident };
  }

  @Patch("residents/:id")
  async updateResident(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ resident: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateResidentSchema, body);
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Resident not found." });
    }
    if (input.role === "super_admin" && user.role !== "super_admin") {
      throw new BadRequestException({ code: "forbidden", message: "Only a super admin can create a super admin." });
    }
    if (existing.role === "super_admin" && user.role !== "super_admin") {
      throw new BadRequestException({ code: "forbidden", message: "You cannot change a super admin." });
    }
    const resident = await this.prisma.user.update({
      where: { id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.role ? { role: input.role } : {}),
        ...(input.flatId !== undefined ? { flatId: input.flatId } : {}),
      },
      select: { id: true, name: true, email: true, phone: true, role: true, status: true, flatId: true },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "resident.updated",
      entityType: "User",
      entityId: id,
    });
    return { resident };
  }

  /* ----------------------------------- towers --------------------------------- */

  @Get("towers")
  async towers(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ towers: unknown[] }> {
    const user = currentUser(request);
    const towers = await this.prisma.tower.findMany({
      where: { apartmentId: apartmentScope(user, { apartmentId }) },
      include: { flats: true },
      orderBy: { name: "asc" },
    });
    return {
      towers: towers.map((tower) => ({
        ...tower,
        flatsCount: tower.flats.length,
        occupiedPercent:
          tower.flats.length === 0
            ? 0
            : Math.round((tower.flats.filter((f) => f.status === "self" || f.status === "rented").length / tower.flats.length) * 100),
      })),
    };
  }

  @Post("towers")
  async createTower(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ tower: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createTowerSchema, body);
    const existing = await this.prisma.tower.findUnique({
      where: { apartmentId_name: { apartmentId: user.apartmentId, name: input.name } },
    });
    if (existing) throw new BadRequestException({ code: "tower_exists", message: "This tower already exists." });
    const tower = await this.prisma.tower.create({
      data: { apartmentId: user.apartmentId, name: input.name, floors: input.floors },
    });
    return { tower };
  }

  @Delete("towers/:id")
  async deleteTower(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const tower = await this.prisma.tower.findUnique({ where: { id } });
    if (!tower || tower.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Tower not found." });
    }
    await this.prisma.tower.delete({ where: { id } });
    return { ok: true };
  }

  @Get("flats")
  async flats(@Req() request: AuthedRequest, @Query("towerId") towerId?: string, @Query("apartmentId") apartmentId?: string): Promise<{ flats: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (towerId) where.towerId = towerId;
    const flats = await this.prisma.flat.findMany({
      where,
      include: { tower: true, users: { select: { id: true, name: true, role: true } } },
      orderBy: { number: "asc" },
      take: 1000,
    });
    return { flats };
  }

  @Post("flats")
  async createFlat(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ flat: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createFlatSchema, body);
    if (input.towerId) {
      const tower = await this.prisma.tower.findUnique({ where: { id: input.towerId } });
      if (!tower || tower.apartmentId !== user.apartmentId) {
        throw new BadRequestException({ code: "tower_not_found", message: "Tower not found." });
      }
    }
    const existing = await this.prisma.flat.findUnique({
      where: { apartmentId_number: { apartmentId: user.apartmentId, number: input.number } },
    });
    if (existing) throw new BadRequestException({ code: "flat_exists", message: "This flat already exists." });
    const flat = await this.prisma.flat.create({
      data: {
        apartmentId: user.apartmentId,
        towerId: input.towerId ?? null,
        number: input.number,
        floor: input.floor,
        type: input.type,
        areaSqft: input.areaSqft ?? null,
        status: input.status,
      },
    });
    return { flat };
  }

  @Patch("flats/:id")
  async updateFlat(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ flat: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createFlatSchema.partial(), body);
    const existing = await this.prisma.flat.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Flat not found." });
    }
    const flat = await this.prisma.flat.update({ where: { id }, data: input });
    return { flat };
  }

  @Delete("flats/:id")
  async deleteFlat(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.flat.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Flat not found." });
    }
    await this.prisma.flat.delete({ where: { id } });
    return { ok: true };
  }

  /* ------------------------------------ roles --------------------------------- */

  @Get("roles")
  async roles(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ roles: unknown[] }> {
    const user = currentUser(request);
    const roles = await this.prisma.role.findMany({
      where: { apartmentId: apartmentScope(user, { apartmentId }) },
      orderBy: { createdAt: "asc" },
    });
    return { roles };
  }

  @Post("roles")
  async createRole(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ role: unknown }> {
    const user = currentUser(request);
    const input = parseBody(roleSchema, body);
    const existing = await this.prisma.role.findUnique({
      where: { apartmentId_name: { apartmentId: user.apartmentId, name: input.name } },
    });
    if (existing) throw new BadRequestException({ code: "role_exists", message: "This role already exists." });
    const role = await this.prisma.role.create({
      data: { apartmentId: user.apartmentId, name: input.name, permissions: input.permissions },
    });
    return { role };
  }

  @Patch("roles/:id")
  async updateRole(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ role: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateRoleSchema, body);
    const existing = await this.prisma.role.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Role not found." });
    }
    const role = await this.prisma.role.update({ where: { id }, data: { permissions: input.permissions } });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "role.permission.changed",
      entityType: "Role",
      entityId: id,
      meta: `${existing.name}: ${input.permissions.join(", ")}`,
    });
    return { role };
  }

  /* ---------------------------------- committee ------------------------------- */

  @Get("committee")
  async committee(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ committee: unknown[] }> {
    const user = currentUser(request);
    const committee = await this.prisma.committeeMember.findMany({
      where: { apartmentId: apartmentScope(user, { apartmentId }) },
      orderBy: { createdAt: "asc" },
    });
    return { committee };
  }

  @Post("committee")
  async addMember(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ member: unknown }> {
    const user = currentUser(request);
    const input = parseBody(committeeMemberSchema, body);
    const member = await this.prisma.committeeMember.create({
      data: { apartmentId: user.apartmentId, role: input.role, name: input.name, flatLabel: input.flatLabel },
    });
    return { member };
  }

  @Patch("committee/:id")
  async updateMember(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ member: unknown }> {
    const user = currentUser(request);
    const input = parseBody(committeeMemberSchema.partial(), body);
    const existing = await this.prisma.committeeMember.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Committee member not found." });
    }
    const member = await this.prisma.committeeMember.update({ where: { id }, data: input });
    return { member };
  }

  @Delete("committee/:id")
  async removeMember(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.committeeMember.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Committee member not found." });
    }
    await this.prisma.committeeMember.delete({ where: { id } });
    return { ok: true };
  }

  /* ----------------------------------- reports -------------------------------- */

  @Get("reports")
  async reports(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ reports: unknown }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    const [complaints, invoices, events, payments] = await Promise.all([
      this.prisma.complaint.findMany({ where: { apartmentId: aptId } }),
      this.prisma.invoice.findMany({ where: { apartmentId: aptId } }),
      this.prisma.communityEvent.findMany({ where: { apartmentId: aptId } }),
      this.prisma.payment.findMany({ where: { apartmentId: aptId, status: "succeeded" } }),
    ]);

    const byCategoryMap = new Map<string, number>();
    for (const c of complaints) byCategoryMap.set(c.category, (byCategoryMap.get(c.category) ?? 0) + 1);
    const byCategory = [...byCategoryMap.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const now = new Date();
    const collection: { month: string; value: number }[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthInvoices = invoices.filter((inv) => inv.dueDate >= start && inv.dueDate < end);
      const billed = monthInvoices.reduce((sum, inv) => sum + inv.amountPaise, 0);
      const paid = monthInvoices.reduce((sum, inv) => sum + inv.paidPaise, 0);
      collection.push({
        month: start.toLocaleString("en-US", { month: "short" }),
        value: billed === 0 ? 0 : Math.round((paid / billed) * 100),
      });
    }

    const resolved = complaints.filter((c) => c.resolvedAt);
    const resolutionDays =
      resolved.length === 0
        ? 0
        : Math.round(
            (resolved.reduce((sum, c) => sum + ((c.resolvedAt as Date).getTime() - c.createdAt.getTime()) / 86400000, 0) /
              resolved.length) *
              10,
          ) / 10;
    const outstanding = invoices.reduce((sum, inv) => sum + Math.max(0, inv.amountPaise - inv.paidPaise), 0);
    const registrations = await this.prisma.eventRegistration.count({ where: { event: { apartmentId: aptId }, status: "confirmed" } });

    return {
      reports: {
        outstandingPaise: outstanding,
        duesPaise: outstanding,
        resolutionDays,
        avgResolutionDays: resolutionDays,
        resolvedCount: resolved.length,
        totalComplaints: complaints.length,
        registrations,
        eventsCount: events.length,
        collectedPaise: payments.reduce((sum, p) => sum + p.amountPaise, 0),
        collection,
        byCategory,
      },
    };
  }

  /* ---------------------------------- apartment ------------------------------- */

  @Get("apartment")
  async apartment(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ apartment: unknown }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    const apartment = await this.prisma.apartment.findUnique({ where: { id: aptId } });
    if (!apartment) throw new NotFoundException({ code: "not_found", message: "Apartment not found." });
    return { apartment };
  }

  @Patch("apartment")
  async updateApartment(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ apartment: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateApartmentSchema, body);
    const apartment = await this.prisma.apartment.update({
      where: { id: user.apartmentId },
      data: {
        ...input,
        ...(input.planRenewsAt ? { planRenewsAt: new Date(input.planRenewsAt) } : {}),
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "apartment.updated",
      entityType: "Apartment",
      entityId: apartment.id,
    });
    return { apartment };
  }

  /* ---------------------------------- workers --------------------------------- */

  @Get("worker-reports")
  async workerReports(@Req() request: AuthedRequest): Promise<{ reports: unknown[] }> {
    const user = currentUser(request);
    const reports = await this.prisma.workerReport.findMany({
      where: { worker: { OR: [{ apartmentId: user.apartmentId }, { apartmentId: null }] } },
      include: { worker: { select: { id: true, name: true, job: true } }, user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { reports };
  }

  @Patch("worker-reports/:id")
  async resolveWorkerReport(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: { status?: string },
  ): Promise<{ report: unknown }> {
    const user = currentUser(request);
    if (!body?.status || !["open", "reviewed", "closed"].includes(body.status)) {
      throw new BadRequestException({ code: "bad_status", message: "Pick a valid report status." });
    }
    const existing = await this.prisma.workerReport.findUnique({ where: { id }, include: { worker: true } });
    if (!existing || (existing.worker.apartmentId && existing.worker.apartmentId !== user.apartmentId)) {
      throw new NotFoundException({ code: "not_found", message: "Report not found." });
    }
    const report = await this.prisma.workerReport.update({ where: { id }, data: { status: body.status } });
    return { report };
  }
}
