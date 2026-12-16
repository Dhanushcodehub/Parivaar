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
import { createWorkerSchema, workerQuoteSchema, workerReportSchema } from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("workers")
@UseGuards(AuthGuard, RolesGuard)
export class WorkersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @Req() request: AuthedRequest,
    @Query("job") job?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ workers: unknown[] }> {
    const user = currentUser(request);
    const aptId = apartmentScope(user, { apartmentId });
    const where: Record<string, unknown> = {
      status: { not: "removed" },
      OR: [{ apartmentId: aptId }, { apartmentId: null }],
    };
    if (job && job !== "All") where.job = job;
    const workers = await this.prisma.workerListing.findMany({
      where,
      include: { quotes: { orderBy: { createdAt: "desc" }, take: 10 } },
      orderBy: [{ verified: "desc" }, { recommendCount: "desc" }],
      take: 200,
    });
    return { workers };
  }

  @Get(":id")
  async detail(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ worker: unknown }> {
    const user = currentUser(request);
    const worker = await this.prisma.workerListing.findFirst({
      where: { OR: [{ id }, { name: id }] },
      include: { quotes: { orderBy: { createdAt: "desc" } } },
    });
    if (!worker || (worker.apartmentId !== null && worker.apartmentId !== user.apartmentId)) {
      throw new NotFoundException({ code: "not_found", message: "Worker not found." });
    }
    return { worker };
  }

  @Post()
  @Roles("admin", "super_admin")
  async create(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ worker: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createWorkerSchema, body);
    const worker = await this.prisma.workerListing.create({
      data: {
        apartmentId: user.apartmentId,
        name: input.name,
        job: input.job,
        phone: input.phone ?? null,
        area: input.area,
        years: input.years,
        languages: input.languages,
        hours: input.hours,
        rating: input.rating,
        jobsDone: input.jobsDone,
        verified: input.verified,
        status: input.status,
        tone: input.tone,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "worker.created",
      entityType: "WorkerListing",
      entityId: worker.id,
    });
    return { worker };
  }

  @Patch(":id")
  @Roles("admin", "super_admin")
  async update(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ worker: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createWorkerSchema.partial(), body);
    const existing = await this.prisma.workerListing.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Worker not found." });
    if (user.role !== "super_admin" && existing.apartmentId !== user.apartmentId) {
      throw new BadRequestException({ code: "forbidden", message: "You cannot change this worker." });
    }
    const worker = await this.prisma.workerListing.update({ where: { id }, data: input });
    return { worker };
  }

  @Delete(":id")
  @Roles("admin", "super_admin")
  async remove(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.workerListing.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: "not_found", message: "Worker not found." });
    if (user.role !== "super_admin" && existing.apartmentId !== user.apartmentId) {
      throw new BadRequestException({ code: "forbidden", message: "You cannot remove this worker." });
    }
    await this.prisma.workerListing.update({ where: { id }, data: { status: "removed" } });
    return { ok: true };
  }

  @Post(":id/recommend")
  async recommend(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ worker: unknown }> {
    const user = currentUser(request);
    const input = parseBody(workerQuoteSchema, body);
    const worker = await this.prisma.workerListing.findUnique({ where: { id } });
    if (!worker || (worker.apartmentId !== null && worker.apartmentId !== user.apartmentId)) {
      throw new NotFoundException({ code: "not_found", message: "Worker not found." });
    }
    const updated = await this.prisma.workerListing.update({
      where: { id },
      data: {
        recommendCount: { increment: 1 },
        quotes: { create: { text: input.text, by: user.flat?.number ?? user.name } },
      },
      include: { quotes: { orderBy: { createdAt: "desc" } } },
    });
    return { worker: updated };
  }

  @Post(":id/report")
  async report(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ ok: true }> {
    const user = currentUser(request);
    const input = parseBody(workerReportSchema, body);
    const worker = await this.prisma.workerListing.findUnique({ where: { id } });
    if (!worker || (worker.apartmentId !== null && worker.apartmentId !== user.apartmentId)) {
      throw new NotFoundException({ code: "not_found", message: "Worker not found." });
    }
    await this.prisma.workerReport.create({
      data: { workerId: id, userId: user.id, reason: input.reason },
    });
    await this.prisma.workerListing.update({ where: { id }, data: { status: "review" } });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "worker.reported",
      entityType: "WorkerListing",
      entityId: id,
      meta: input.reason.slice(0, 200),
    });
    return { ok: true };
  }
}
