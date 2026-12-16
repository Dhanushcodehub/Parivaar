import {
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
import {
  complaintNoteSchema,
  createComplaintSchema,
  updateComplaintSchema,
} from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, residentFlatLabel, writeAudit, notify } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("complaints")
@UseGuards(AuthGuard, RolesGuard)
export class ComplaintsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @Req() request: AuthedRequest,
    @Query("status") status?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ complaints: unknown[] }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const aptId = apartmentScope(user, { apartmentId });
    const where: Record<string, unknown> = { apartmentId: aptId };
    if (!manager) where.raisedById = user.id;
    if (status) where.status = status;

    const complaints = await this.prisma.complaint.findMany({
      where,
      include: {
        raisedBy: { select: { id: true, name: true, phone: true } },
        timeline: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { complaints };
  }

  @Post()
  async create(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ complaint: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createComplaintSchema, body);
    const count = await this.prisma.complaint.count({ where: { apartmentId: user.apartmentId } });
    const code = `CMP-${1040 + count + 1}`;
    const flatLabel = input.flatLabel || residentFlatLabel(user);

    const complaint = await this.prisma.complaint.create({
      data: {
        code,
        apartmentId: user.apartmentId,
        raisedById: user.id,
        flatLabel,
        flatId: input.flatId ?? user.flat?.id ?? null,
        category: input.category,
        title: input.title,
        description: input.description,
        priority: input.priority,
        status: "Submitted",
        attachmentUrls: input.attachmentUrls,
        timeline: { create: { status: "Submitted", note: "Complaint received", byName: user.name } },
      },
      include: { timeline: true, raisedBy: { select: { id: true, name: true } } },
    });

    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "complaint.created",
      entityType: "Complaint",
      entityId: complaint.id,
      meta: code,
    });
    return { complaint };
  }

  @Get(":id")
  async detail(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ complaint: unknown }> {
    const user = currentUser(request);
    const complaint = await this.prisma.complaint.findFirst({
      where: { OR: [{ id }, { code: id }] },
      include: {
        raisedBy: { select: { id: true, name: true, phone: true } },
        timeline: { orderBy: { createdAt: "asc" } },
        comments: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!complaint || complaint.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Complaint not found." });
    }
    const manager = user.role === "admin" || user.role === "super_admin";
    if (!manager && complaint.raisedById !== user.id) {
      throw new NotFoundException({ code: "not_found", message: "Complaint not found." });
    }
    return {
      complaint: {
        ...complaint,
        comments: manager ? complaint.comments : complaint.comments.filter((c) => !c.internal),
      },
    };
  }

  @Patch(":id")
  @Roles("admin", "super_admin")
  async update(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<{ complaint: unknown }> {
    const user = currentUser(request);
    const input = parseBody(updateComplaintSchema, body);
    const existing = await this.prisma.complaint.findFirst({ where: { OR: [{ id }, { code: id }] } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Complaint not found." });
    }

    const status = input.status ?? existing.status;
    const complaint = await this.prisma.complaint.update({
      where: { id: existing.id },
      data: {
        status,
        ...(input.priority ? { priority: input.priority } : {}),
        ...(input.assignedTo ? { assignedTo: input.assignedTo } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
        ...(status === "Resolved" ? { resolvedAt: new Date() } : {}),
        timeline: {
          create: {
            status,
            note: input.note ?? (input.assignedTo ? `Assigned to ${input.assignedTo}` : ""),
            byName: user.name,
          },
        },
      },
      include: {
        raisedBy: { select: { id: true, name: true, phone: true } },
        timeline: { orderBy: { createdAt: "asc" } },
        comments: { orderBy: { createdAt: "asc" } },
      },
    });

    await notify(this.prisma, {
      apartmentId: complaint.apartmentId,
      userId: complaint.raisedById,
      title: "Complaint update",
      text: `${complaint.code} is ${complaint.status.toLowerCase()}`,
      icon: "wrench",
      tone: "#B7A5FF",
    });
    await writeAudit(this.prisma, {
      apartmentId: complaint.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "complaint.status.changed",
      entityType: "Complaint",
      entityId: complaint.id,
      meta: `${existing.status} -> ${complaint.status}`,
    });
    return { complaint };
  }

  @Post(":id/comments")
  async addComment(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<{ comment: unknown }> {
    const user = currentUser(request);
    const input = parseBody(complaintNoteSchema, body);
    const complaint = await this.prisma.complaint.findFirst({ where: { OR: [{ id }, { code: id }] } });
    if (!complaint || complaint.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Complaint not found." });
    }
    const manager = user.role === "admin" || user.role === "super_admin";
    if (!manager && complaint.raisedById !== user.id) {
      throw new NotFoundException({ code: "not_found", message: "Complaint not found." });
    }
    const comment = await this.prisma.complaintComment.create({
      data: {
        complaintId: complaint.id,
        authorId: user.id,
        authorName: user.name,
        body: input.body,
        internal: manager ? input.internal : false,
      },
    });
    if (manager && !input.internal) {
      await notify(this.prisma, {
        apartmentId: complaint.apartmentId,
        userId: complaint.raisedById,
        title: "New note on your complaint",
        text: `${complaint.code}: ${input.body.slice(0, 80)}`,
        icon: "wrench",
        tone: "#B7A5FF",
      });
    }
    return { comment };
  }
}
