import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { collectParcelSchema, createParcelSchema } from "@parivaar/validation";

import { AuthGuard, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, notify, writeAudit } from "../common/helpers";
import { parseBody, randomDigits } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("parcels")
@UseGuards(AuthGuard, RolesGuard)
export class ParcelsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @Req() request: AuthedRequest,
    @Query("status") status?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ parcels: unknown[] }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (!manager) where.flatLabel = user.flat?.number ?? "Your flat";
    if (status) where.status = status;
    const parcels = await this.prisma.parcel.findMany({ where, orderBy: { arrivedAt: "desc" }, take: 200 });
    return { parcels };
  }

  @Post()
  async create(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ parcel: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createParcelSchema, body);
    const code = randomDigits(4);
    const title = `${input.courier} · ${input.packages} ${input.packages === 1 ? "box" : "boxes"}`;
    const parcel = await this.prisma.parcel.create({
      data: {
        apartmentId: user.apartmentId,
        flatLabel: input.flatLabel,
        courier: input.courier,
        title,
        shelf: input.shelf,
        status: "waiting",
        code,
      },
    });
    const residents = await this.prisma.user.findMany({
      where: { apartmentId: user.apartmentId, flat: { number: input.flatLabel } },
      select: { id: true },
    });
    for (const resident of residents) {
      await notify(this.prisma, {
        apartmentId: user.apartmentId,
        userId: resident.id,
        title: "Parcel arrived",
        text: `${title} · Shelf ${input.shelf}`,
        icon: "package",
        tone: "#ACCBFF",
      });
    }
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "parcel.recorded",
      entityType: "Parcel",
      entityId: parcel.id,
      meta: `${input.flatLabel} ${title}`,
    });
    // The code is shown to the resident who owns the flat and to admins.
    const manager = user.role === "admin" || user.role === "super_admin";
    const ownsFlat = user.flat?.number === input.flatLabel;
    return { parcel: manager || ownsFlat ? parcel : { ...parcel, code: undefined } };
  }

  @Post(":id/collect")
  async collect(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ parcel: unknown }> {
    const user = currentUser(request);
    const input = parseBody(collectParcelSchema, body);
    const parcel = await this.prisma.parcel.findUnique({ where: { id } });
    if (!parcel || parcel.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Parcel not found." });
    }
    if (parcel.status === "collected") {
      throw new BadRequestException({ code: "already_collected", message: "This parcel is already collected." });
    }
    if (parcel.code !== input.code.trim()) {
      await writeAudit(this.prisma, {
        apartmentId: user.apartmentId,
        actorId: user.id,
        actorName: user.name,
        action: "parcel.code.wrong",
        entityType: "Parcel",
        entityId: parcel.id,
      });
      throw new BadRequestException({ code: "wrong_code", message: "Wrong code. Try again." });
    }
    const updated = await this.prisma.parcel.update({
      where: { id },
      data: {
        status: "collected",
        collectedAt: new Date(),
        collectedBy: input.collectedBy || user.name,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "parcel.collected",
      entityType: "Parcel",
      entityId: id,
    });
    return { parcel: updated };
  }
}
