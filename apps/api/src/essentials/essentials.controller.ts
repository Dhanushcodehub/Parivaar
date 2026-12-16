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
import { createSubscriptionSchema, pauseSubscriptionSchema } from "@parivaar/validation";

import { AuthGuard, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, residentFlatLabel, writeAudit } from "../common/helpers";
import { parseBody } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller("essentials")
@UseGuards(AuthGuard, RolesGuard)
export class EssentialsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("vendors")
  async vendors(@Req() request: AuthedRequest): Promise<{ vendors: unknown[] }> {
    const user = currentUser(request);
    const vendors = await this.prisma.essentialVendor.findMany({
      where: { apartmentId: apartmentScope(user) },
      orderBy: { name: "asc" },
    });
    return { vendors };
  }

  @Post("vendors")
  async addVendor(@Req() request: AuthedRequest, @Body() body: { name?: string; category?: string; note?: string }): Promise<{ vendor: unknown }> {
    const user = currentUser(request);
    if (user.role !== "admin" && user.role !== "super_admin") {
      throw new BadRequestException({ code: "forbidden", message: "Only admins can add a vendor." });
    }
    if (!body?.name || body.name.trim().length < 2) {
      throw new BadRequestException({ code: "bad_name", message: "Enter the vendor name." });
    }
    const vendor = await this.prisma.essentialVendor.create({
      data: {
        apartmentId: user.apartmentId,
        name: body.name.trim(),
        category: body.category?.trim() || "General",
        note: body.note?.trim() || "",
      },
    });
    return { vendor };
  }

  @Get("subscriptions")
  async subscriptions(@Req() request: AuthedRequest, @Query("apartmentId") apartmentId?: string): Promise<{ subscriptions: unknown[] }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }), status: "active" };
    if (!manager) where.userId = user.id;
    const subscriptions = await this.prisma.essentialSubscription.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });
    return { subscriptions };
  }

  @Post("subscriptions")
  async subscribe(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ subscription: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createSubscriptionSchema, body);
    const subscription = await this.prisma.essentialSubscription.create({
      data: {
        apartmentId: user.apartmentId,
        userId: user.id,
        flatLabel: residentFlatLabel(user),
        itemName: input.itemName,
        plan: input.plan,
        pricePaise: input.pricePaise,
        priceLabel: input.priceLabel || `₹${Math.round(input.pricePaise / 100)}`,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "essential.subscribed",
      entityType: "EssentialSubscription",
      entityId: subscription.id,
      meta: input.itemName,
    });
    return { subscription };
  }

  @Patch("subscriptions/:id/pause")
  async pause(@Req() request: AuthedRequest, @Param("id") id: string, @Body() body: unknown): Promise<{ subscription: unknown }> {
    const user = currentUser(request);
    const input = parseBody(pauseSubscriptionSchema, body);
    const existing = await this.prisma.essentialSubscription.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    if (existing.userId !== user.id && user.role !== "admin" && user.role !== "super_admin") {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    const until = new Date(input.until);
    if (Number.isNaN(until.getTime())) {
      throw new BadRequestException({ code: "bad_date", message: "Pick a valid resume date." });
    }
    const subscription = await this.prisma.essentialSubscription.update({
      where: { id },
      data: { paused: true, pausedUntil: until },
    });
    return { subscription };
  }

  @Patch("subscriptions/:id/resume")
  async resume(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ subscription: unknown }> {
    const user = currentUser(request);
    const existing = await this.prisma.essentialSubscription.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    if (existing.userId !== user.id && user.role !== "admin" && user.role !== "super_admin") {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    const subscription = await this.prisma.essentialSubscription.update({
      where: { id },
      data: { paused: false, pausedUntil: null },
    });
    return { subscription };
  }

  @Delete("subscriptions/:id")
  async cancel(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ ok: true }> {
    const user = currentUser(request);
    const existing = await this.prisma.essentialSubscription.findUnique({ where: { id } });
    if (!existing || existing.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    if (existing.userId !== user.id && user.role !== "admin" && user.role !== "super_admin") {
      throw new NotFoundException({ code: "not_found", message: "Subscription not found." });
    }
    await this.prisma.essentialSubscription.update({ where: { id }, data: { status: "cancelled", paused: false } });
    return { ok: true };
  }

  @Get("orders")
  async orders(
    @Req() request: AuthedRequest,
    @Query("month") month?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ orders: unknown[]; summary: { totalPaise: number; delivered: number; missed: number } }> {
    const user = currentUser(request);
    const manager = user.role === "admin" || user.role === "super_admin";
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (!manager) where.subscription = { userId: user.id };
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [year, mon] = month.split("-").map(Number);
      where.date = { gte: new Date(Date.UTC(year ?? 2000, (mon ?? 1) - 1, 1)), lt: new Date(Date.UTC(year ?? 2000, mon ?? 1, 1)) };
    }
    const orders = await this.prisma.essentialOrder.findMany({
      where,
      include: { subscription: { select: { itemName: true, plan: true, flatLabel: true, priceLabel: true } } },
      orderBy: { date: "desc" },
      take: 300,
    });
    const summary = {
      totalPaise: orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.amountPaise, 0),
      delivered: orders.filter((o) => o.status === "delivered").length,
      missed: orders.filter((o) => o.status === "missed").length,
    };
    return { orders, summary };
  }

  @Post("orders/:id/missed")
  async reportMissed(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ order: unknown }> {
    const user = currentUser(request);
    const order = await this.prisma.essentialOrder.findUnique({
      where: { id },
      include: { subscription: true },
    });
    if (!order || order.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Delivery not found." });
    }
    if (order.subscription.userId !== user.id && user.role !== "admin" && user.role !== "super_admin") {
      throw new NotFoundException({ code: "not_found", message: "Delivery not found." });
    }
    const updated = await this.prisma.essentialOrder.update({
      where: { id },
      data: { status: "missed", amountPaise: 0 },
    });
    return { order: updated };
  }
}
