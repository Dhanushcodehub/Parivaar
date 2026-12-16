import { createHmac } from "node:crypto";

import {
  BadGatewayException,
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
import { confirmPaymentSchema, createInvoiceSchema, createPaymentSchema } from "@parivaar/validation";

import { AuthGuard, Roles, RolesGuard, currentUser, type AuthedRequest } from "../common/auth.guard";
import { apartmentScope, notify, writeAudit } from "../common/helpers";
import { parseBody, randomDigits } from "../common/http";
import { PrismaService } from "../prisma/prisma.service";

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly prisma: PrismaService) {}

  private isManager(role: string): boolean {
    return role === "admin" || role === "super_admin";
  }

  @Get("invoices")
  async listInvoices(
    @Req() request: AuthedRequest,
    @Query("status") status?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ invoices: unknown[] }> {
    const user = currentUser(request);
    const manager = this.isManager(user.role);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (!manager) where.flatLabel = user.flat?.number ?? "Your flat";
    if (status) where.status = status;

    const invoices = await this.prisma.invoice.findMany({
      where,
      orderBy: { dueDate: "desc" },
      take: 200,
    });
    return { invoices };
  }

  @Get("invoices/:id")
  async invoice(@Req() request: AuthedRequest, @Param("id") id: string): Promise<{ invoice: unknown }> {
    const user = currentUser(request);
    const invoice = await this.prisma.invoice.findUnique({ where: { id }, include: { payments: true, flat: true } });
    if (!invoice || invoice.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Invoice not found." });
    }
    const manager = this.isManager(user.role);
    if (!manager && invoice.flatLabel !== (user.flat?.number ?? "")) {
      throw new NotFoundException({ code: "not_found", message: "Invoice not found." });
    }
    return { invoice };
  }

  @Post("invoices")
  @Roles("admin", "super_admin")
  async createInvoice(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ invoices: unknown[] }> {
    const user = currentUser(request);
    const input = parseBody(createInvoiceSchema, body);
    const apartmentId = user.apartmentId;

    let flatLabel = input.flatLabel ?? "";
    let flatId: string | null = input.flatId ?? null;
    if (flatId) {
      const flat = await this.prisma.flat.findUnique({ where: { id: flatId } });
      if (!flat || flat.apartmentId !== apartmentId) {
        throw new BadRequestException({ code: "flat_not_found", message: "Flat not found." });
      }
      flatLabel = flat.number;
    } else if (flatLabel === "ALL") {
      const flats = await this.prisma.flat.findMany({ where: { apartmentId }, orderBy: { number: "asc" } });
      if (flats.length === 0) {
        throw new BadRequestException({ code: "no_flats", message: "Add towers and flats first." });
      }
      const created: unknown[] = [];
      for (const flat of flats) {
        created.push(await this.createOneInvoice(apartmentId, flat.id, flat.number, input));
      }
      await writeAudit(this.prisma, {
        apartmentId,
        actorId: user.id,
        actorName: user.name,
        action: "invoice.bulk.created",
        entityType: "Invoice",
        meta: input.period,
      });
      return { invoices: created };
    } else {
      const flat = await this.prisma.flat.findFirst({ where: { apartmentId, number: flatLabel } });
      flatId = flat?.id ?? null;
    }

    const totalPaise = input.items.reduce((sum, item) => sum + item.amountPaise, 0);
    if (totalPaise <= 0) {
      throw new BadRequestException({ code: "bad_total", message: "Invoice total must be positive." });
    }

    const invoice = await this.createOneInvoiceWithId(apartmentId, flatId, flatLabel, input, totalPaise);
    const residents = await this.prisma.user.findMany({
      where: { apartmentId, flat: { number: flatLabel } },
      select: { id: true },
    });
    for (const resident of residents) {
      await notify(this.prisma, {
        apartmentId,
        userId: resident.id,
        title: "Bill generated",
        text: `${input.period} · ₹${(totalPaise / 100).toLocaleString("en-IN")}`,
        icon: "receipt",
        tone: "#CDEB6C",
      });
    }
    await writeAudit(this.prisma, {
      apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "invoice.created",
      entityType: "Invoice",
      entityId: invoice.id,
      meta: invoice.code,
    });
    return { invoices: [invoice] };
  }

  private async createOneInvoice(
    apartmentId: string,
    flatId: string | null,
    flatLabel: string,
    input: { period: string; dueDate: string; dueLabel?: string; items: { label: string; amountPaise: number }[]; note: string },
  ): Promise<unknown> {
    const totalPaise = input.items.reduce((sum, item) => sum + item.amountPaise, 0);
    return this.createOneInvoiceWithId(apartmentId, flatId, flatLabel, input, totalPaise);
  }

  private async createOneInvoiceWithId(
    apartmentId: string,
    flatId: string | null,
    flatLabel: string,
    input: { period: string; dueDate: string; dueLabel?: string; items: { label: string; amountPaise: number }[]; note: string },
    totalPaise: number,
  ): Promise<{ id: string; code: string }> {
    const count = await this.prisma.invoice.count({ where: { apartmentId } });
    const now = new Date();
    const code = `INV-${String(now.getMonth() + 1).padStart(2, "0")}-${String(100 + count + 1)}`;
    const dueDate = new Date(input.dueDate);
    if (Number.isNaN(dueDate.getTime())) {
      throw new BadRequestException({ code: "bad_due_date", message: "Pick a valid due date." });
    }
    const invoice = await this.prisma.invoice.create({
      data: {
        code,
        apartmentId,
        flatId,
        flatLabel,
        period: input.period,
        dueDate,
        dueLabel: input.dueLabel ?? `Due ${dueDate.getDate()}`,
        status: "Unpaid",
        amountPaise: totalPaise,
        items: input.items,
        note: input.note,
      },
      select: { id: true, code: true },
    });
    return invoice;
  }

  @Get("payments")
  async listPayments(
    @Req() request: AuthedRequest,
    @Query("status") status?: string,
    @Query("apartmentId") apartmentId?: string,
  ): Promise<{ payments: unknown[]; totalPaise: number }> {
    const user = currentUser(request);
    const manager = this.isManager(user.role);
    const where: Record<string, unknown> = { apartmentId: apartmentScope(user, { apartmentId }) };
    if (!manager) where.userId = user.id;
    if (status) where.status = status;

    const payments = await this.prisma.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    const totalPaise = payments
      .filter((p) => p.status === "succeeded" || p.status === "posted")
      .reduce((sum, p) => sum + p.amountPaise, 0);
    return { payments, totalPaise };
  }

  @Post("payments")
  async createPayment(@Req() request: AuthedRequest, @Body() body: unknown): Promise<{ payment: unknown; checkout: unknown }> {
    const user = currentUser(request);
    const input = parseBody(createPaymentSchema, body);

    let invoice: { id: string; apartmentId: string; flatLabel: string; amountPaise: number; paidPaise: number; status: string; period: string; code: string } | null = null;
    if (input.invoiceId) {
      invoice = await this.prisma.invoice.findUnique({ where: { id: input.invoiceId } });
      if (!invoice || invoice.apartmentId !== user.apartmentId) {
        throw new NotFoundException({ code: "not_found", message: "Invoice not found." });
      }
      const manager = this.isManager(user.role);
      if (!manager && invoice.flatLabel !== (user.flat?.number ?? "")) {
        throw new NotFoundException({ code: "not_found", message: "Invoice not found." });
      }
      if (invoice.paidPaise >= invoice.amountPaise || invoice.status === "Paid") {
        throw new BadRequestException({ code: "already_paid", message: "This bill is already paid." });
      }
    }

    const amountPaise = input.amountPaise ?? (invoice ? invoice.amountPaise - invoice.paidPaise : 0);
    if (amountPaise <= 0) {
      throw new BadRequestException({ code: "bad_amount", message: "Pick a bill to pay." });
    }
    if (invoice && amountPaise > invoice.amountPaise - invoice.paidPaise) {
      throw new BadRequestException({ code: "bad_amount", message: "Amount is more than the bill balance." });
    }

    const count = await this.prisma.payment.count();
    const code = `TXN-${88214 + count + 1}`;
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const gateway = keyId && keySecret ? "razorpay" : "manual";
    let gatewayOrderId: string | null = null;

    if (gateway === "razorpay") {
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: code,
          notes: { invoiceId: invoice?.id ?? "", userId: user.id },
        }),
      }).catch(() => null);
      if (!response || !response.ok) {
        throw new BadGatewayException({ code: "gateway_unavailable", message: "Payment gateway is not reachable. Try again." });
      }
      const order = (await response.json()) as { id?: string };
      gatewayOrderId = order.id ?? null;
      if (!gatewayOrderId) {
        throw new BadGatewayException({ code: "gateway_error", message: "Payment gateway did not create an order." });
      }
    }

    const payment = await this.prisma.payment.create({
      data: {
        code,
        apartmentId: user.apartmentId,
        invoiceId: invoice?.id ?? null,
        userId: user.id,
        flatLabel: invoice?.flatLabel ?? user.flat?.number ?? "Your flat",
        amountPaise,
        method: input.method,
        status: "pending",
        gateway,
        gatewayOrderId,
      },
    });
    await writeAudit(this.prisma, {
      apartmentId: user.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "payment.created",
      entityType: "Payment",
      entityId: payment.id,
      meta: `${code} ${amountPaise}`,
    });
    return {
      payment,
      checkout: {
        gateway,
        keyId: gateway === "razorpay" ? keyId : null,
        orderId: gatewayOrderId,
        amountPaise,
        currency: "INR",
        paymentId: payment.id,
      },
    };
  }

  @Post("payments/:id/confirm")
  async confirmPayment(
    @Req() request: AuthedRequest,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<{ payment: unknown; invoice: unknown }> {
    const user = currentUser(request);
    const input = parseBody(confirmPaymentSchema, body);
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment || payment.apartmentId !== user.apartmentId) {
      throw new NotFoundException({ code: "not_found", message: "Payment not found." });
    }
    if (payment.userId !== user.id && !this.isManager(user.role)) {
      throw new NotFoundException({ code: "not_found", message: "Payment not found." });
    }
    if (payment.status === "succeeded") {
      const invoice = payment.invoiceId
        ? await this.prisma.invoice.findUnique({ where: { id: payment.invoiceId } })
        : null;
      return { payment, invoice };
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    let gatewayPaymentId = input.gatewayPaymentId ?? null;

    if (payment.gateway === "razorpay" && keySecret) {
      const orderId = input.gatewayOrderId ?? payment.gatewayOrderId ?? "";
      if (!gatewayPaymentId || !input.signature) {
        throw new BadRequestException({ code: "signature_required", message: "Payment confirmation from the gateway is missing." });
      }
      const expected = createHmac("sha256", keySecret).update(`${orderId}|${gatewayPaymentId}`).digest("hex");
      if (expected !== input.signature) {
        throw new BadRequestException({ code: "bad_signature", message: "Payment could not be verified." });
      }
    }

    const count = await this.prisma.payment.count({ where: { status: "succeeded", apartmentId: payment.apartmentId } });
    const receiptNo = `PV-${new Date().getFullYear()}-${String(800 + count + randomDigits(0).length + 11).padStart(4, "0")}`;

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "succeeded",
          method: input.gatewayPaymentId ? "Razorpay" : payment.method,
          gatewayPaymentId,
          receiptNo,
        },
      });

      let invoice = null;
      if (payment.invoiceId) {
        const current = await tx.invoice.findUnique({ where: { id: payment.invoiceId } });
        if (current) {
          const paidPaise = Math.min(current.amountPaise, current.paidPaise + payment.amountPaise);
          invoice = await tx.invoice.update({
            where: { id: current.id },
            data: {
              paidPaise,
              status: paidPaise >= current.amountPaise ? "Paid" : "Partially paid",
            },
          });
        }
      }
      return { updatedPayment, invoice };
    });

    await notify(this.prisma, {
      apartmentId: payment.apartmentId,
      userId: payment.userId,
      title: "Payment successful",
      text: `Receipt ${receiptNo} is ready`,
      icon: "check",
      tone: "#ACCBFF",
    });
    await writeAudit(this.prisma, {
      apartmentId: payment.apartmentId,
      actorId: user.id,
      actorName: user.name,
      action: "payment.succeeded",
      entityType: "Payment",
      entityId: payment.id,
      meta: `${payment.code} ${payment.amountPaise}`,
    });

    return { payment: result.updatedPayment, invoice: result.invoice };
  }
}
