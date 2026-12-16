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
  attendanceSchema,
  createStaffSchema,
  salarySchema,
  staffNoticeSchema,
} from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, writeAudit } from "../common/helpers";
import { parseBody, startOfDay } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("daily-help")
@UseGuards(AuthGuard, RolesGuard)
export class DailyHelpController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("staff")
  async staff(@Req() request: AuthedRequest, @Query("role") role?: string, @Query("apartmentId") apartmentId?: string): Promise<{ staff: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }), active: true };
    if (role && role !== "All") where.role = role;
    const staff = await this.prisma.dailyStaff.findMany({ where, orderBy: { rating: "desc" } });
    return { staff };
  }

  @Post("staff")
  @Roles("admin", "super_admin")
  async createStaff(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ staff: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createStaffSchema, body);
    const staff = await this.prisma.dailyStaff.create({
      data: { ...input, apartmentId: user.apartmentId, phone: input.phone ?? null },
    });
    return { staff };
  }

  @Patch("staff/:id")
  @Roles("admin", "super_admin")
  async updateStaff(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ staff: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createStaffSchema.partial(), body);
    const existing = await this.prisma.dailyStaff.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Staff member not found." });
    }
    const staff = await this.prisma.dailyStaff.update({ where: { id }, data: input });
    return { staff };
  }

  @Delete("staff/:id")
  @Roles("admin", "super_admin")
  async removeStaff(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.dailyStaff.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Staff member not found." });
    }
    await this.prisma.dailyStaff.update({ where: { id }, data: { active: false } });
    return { ok: true };
  }

  /* --------------------------------- attendance ------------------------------- */

  @Get("attendance")
  async attendance(
    @Req() request: AuthedRequest,
    @Query("staffId") staffId?: string,
    @Query("month") month?: string,
  ): Promise<{ attendance: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: user.apartmentId };
    if (staffId) where.staffId = staffId;
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [year, mon] = month.split("-").map(Number);
      where.date = { gte: new Date(Date.UTC(year ?? 2000, (mon ?? 1) - 1, 1)), lt: new Date(Date.UTC(year ?? 2000, mon ?? 1, 1)) };
    }
    const attendance = await this.prisma.staffAttendance.findMany({
      where,
      include: { staff: { select: { id: true, name: true, role: true } } },
      orderBy: { date: "asc" },
      take: 400,
    });
    return { attendance };
  }

  @Post("attendance")
  async markAttendance(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ attendance: unknown }> {
    const user = currentUser(request);
    const input = parseBody(attendanceSchema, body);
    const staff = await this.prisma.dailyStaff.findUnique({ where: { id: input.staffId } });
    if (!staff || staff.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Staff member not found." });
    }
    const date = startOfDay(new Date(input.date));
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException({ code: "bad_date", message: "Pick a valid date." });
    }
    const attendance = await this.prisma.staffAttendance.upsert({
      where: { staffId_date: { staffId: input.staffId, date } },
      update: { status: input.status, note: input.note },
      create: {
        staffId: input.staffId,
        apartmentId: user.apartmentId,
        date,
        status: input.status,
        note: input.note,
      },
    });
    return { attendance };
  }

  /* ----------------------------------- salary --------------------------------- */

  @Get("salary")
  async salaries(@Req() request: AuthedRequest, @Query("staffId") staffId?: string): Promise<{ salaries: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user) };
    if (staffId) where.staffId = staffId;
    const salaries = await this.prisma.staffSalary.findMany({
      where,
      include: { staff: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { salaries };
  }

  @Post("salary")
  async paySalary(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ salary: unknown }> {
    const user = currentUser(request);
    const input = parseBody(salarySchema, body);
    const staff = await this.prisma.dailyStaff.findUnique({ where: { id: input.staffId } });
    if (!staff || staff.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Staff member not found." });
    }
    const salary = await this.prisma.staffSalary.create({
      data: {
        staffId: input.staffId,
        apartmentId: user.apartmentId,
        userId: user.id,
        month: input.month,
        amountPaise: input.amountPaise,
        method: input.method,
        paidOn: input.paidOn || new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      },
      include: { staff: { select: { id: true, name: true, role: true } } },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "staff.salary.paid",
      entityType: "StaffSalary",
      entityId: salary.id,
      meta: `${input.month} ${input.amountPaise}`,
    });
    return { salary };
  }

  /* ---------------------------------- notices --------------------------------- */

  @Get("notices")
  async notices(@Req() request: AuthedRequest, @Query("staffId") staffId?: string): Promise<{ notices: unknown[] }> {
    const user = currentUser(request);
    const where: Record<string, unknown> = { apartmentId: user.apartmentId };
    if (staffId) where.staffId = staffId;
    const notices = await this.prisma.staffNotice.findMany({
      where,
      include: { staff: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { notices };
  }

  @Post("notices")
  async createNotice(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ notice: unknown }> {
    const user = currentUser(request);
    const input = parseBody(staffNoticeSchema, body);
    const staff = await this.prisma.dailyStaff.findUnique({ where: { id: input.staffId } });
    if (!staff || staff.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Staff member not found." });
    }
    const notice = await this.prisma.staffNotice.create({
      data: { staffId: input.staffId, apartmentId: user.apartmentId, title: input.title },
      include: { staff: { select: { id: true, name: true, role: true } } },
    });
    return { notice };
  }
}
