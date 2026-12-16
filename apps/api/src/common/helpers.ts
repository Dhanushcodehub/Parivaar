import { ForbiddenException } from "@nestjs/common";
import type { PrismaService } from "../prisma/prisma.service";
import type { PublicUser } from "../auth/auth.service";
import { isManager } from "./auth.guard";

/** Super admins can act on any apartment by passing apartmentId. Everyone else is fixed to their own. */
export function apartmentScope(user: PublicUser, query?: Record<string, unknown>): string {
  const requested = typeof query?.apartmentId === "string" ? query.apartmentId : "";
  if (user.role === "super_admin" && requested) return requested;
  return user.apartmentId;
}

export function residentFlatLabel(user: PublicUser): string {
  return user.flat?.number ?? "Your flat";
}

export function assertManagerOf(user: PublicUser, apartmentId: string): void {
  if (user.role === "super_admin") return;
  if (user.role === "admin" && user.apartmentId === apartmentId) return;
  throw new ForbiddenException({ code: "forbidden", message: "Only apartment admins can do this." });
}

export function assertCanRead(user: PublicUser, apartmentId: string): void {
  if (user.role === "super_admin") return;
  if (user.apartmentId === apartmentId) return;
  throw new ForbiddenException({ code: "forbidden", message: "You do not have access to this data." });
}

export async function writeAudit(
  prisma: PrismaService,
  input: {
    apartmentId?: string | null;
    actorId?: string | null;
    actorName?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    meta?: string;
  },
): Promise<void> {
  await prisma.auditLog
    .create({
      data: {
        apartmentId: input.apartmentId ?? null,
        actorId: input.actorId ?? null,
        actorName: input.actorName ?? "System",
        action: input.action,
        entityType: input.entityType ?? "",
        entityId: input.entityId ?? "",
        meta: input.meta ?? "",
      },
    })
    .catch(() => undefined);
}

export async function notify(
  prisma: PrismaService,
  input: {
    apartmentId: string;
    userId?: string | null;
    title: string;
    text?: string;
    icon?: string;
    tone?: string;
  },
): Promise<void> {
  await prisma.notification
    .create({
      data: {
        apartmentId: input.apartmentId,
        userId: input.userId ?? null,
        title: input.title,
        text: input.text ?? "",
        icon: input.icon ?? "bell",
        tone: input.tone ?? "#FF6A33",
      },
    })
    .catch(() => undefined);
}

export function isManagerUser(user: PublicUser): boolean {
  return isManager(user);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
