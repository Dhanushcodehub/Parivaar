import { randomBytes } from "node:crypto";

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import type { Apartment, User } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { SESSION_DAYS } from "./cookies";
import { hashPassword, verifyPassword } from "./password";

export type PublicUser = {
  id: string;
  name: string;
  username: string | null;
  email: string;
  phone: string | null;
  whatsapp: string;
  role: string;
  status: string;
  flat: { id: string; number: string } | null;
  apartmentId: string;
  apartment: { id: string; name: string; city: string };
};

type SupabaseUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

function normalizeUsername(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 24);
}

type UserWithApartment = User & { apartment: Apartment; flat?: { id: string; number: string } | null };

function toPublicUser(user: UserWithApartment): PublicUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    whatsapp: user.whatsapp,
    role: user.role,
    status: user.status,
    flat: user.flat ? { id: user.flat.id, number: user.flat.number } : null,
    apartmentId: user.apartment.id,
    apartment: {
      id: user.apartment.id,
      name: user.apartment.name,
      city: user.apartment.city,
    },
  };
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: {
    name: string;
    email: string;
    password: string;
    whatsapp: string;
    apartmentId: string;
  }): Promise<PublicUser> {
    const email = input.email.trim().toLowerCase();

    const apartment = await this.prisma.apartment.findUnique({ where: { id: input.apartmentId } });
    if (!apartment) {
      throw new BadRequestException({ code: "apartment_not_found", message: "Select a valid apartment." });
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException({
        code: "email_taken",
        message: "This Gmail address already has an account. Sign in instead.",
      });
    }

    const user = await this.prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        whatsapp: input.whatsapp,
        passwordHash: hashPassword(input.password),
        role: "resident",
        apartmentId: apartment.id,
      },
      include: { apartment: true, flat: true },
    });

    return toPublicUser(user);
  }

  async login(emailInput: string, password: string): Promise<PublicUser> {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { apartment: true, flat: true },
    });

    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException({
        code: "invalid_credentials",
        message: "The Gmail address or password is not correct.",
      });
    }

    return toPublicUser(user);
  }

  // The phone app signs in with Supabase Auth. It sends the Supabase access
  // token, and the API asks Supabase who that user is. The API never trusts
  // the user id or the apartment from the app.
  async currentSupabaseUser(authorization: string | undefined): Promise<PublicUser> {
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    if (!token) {
      throw new UnauthorizedException({ code: "unauthorized", message: "Sign in to continue." });
    }

    const projectUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!projectUrl || !anonKey) {
      throw new ServiceUnavailableException({
        code: "supabase_not_configured",
        message: "Supabase is not set up on this server.",
      });
    }

    const response = await fetch(`${projectUrl.replace(/\/+$/, "")}/auth/v1/user`, {
      headers: { apikey: anonKey, authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new UnauthorizedException({ code: "invalid_token", message: "Sign in again." });
    }

    const remote = (await response.json()) as SupabaseUser;
    const email = (remote.email ?? "").trim().toLowerCase();
    if (!remote.id || !email) {
      throw new UnauthorizedException({ code: "no_email", message: "Add an email address to your account." });
    }

    const metadata = remote.user_metadata ?? {};
    const phone = String(metadata.phone ?? "");
    const name = String(metadata.full_name ?? "").trim() || email.split("@")[0] || "Resident";
    const apartmentId = String(metadata.apartment_id ?? "");
    let username = normalizeUsername(String(metadata.username ?? "")) || normalizeUsername(email.split("@")[0] ?? "");

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ authId: remote.id }, { email }] },
      include: { apartment: true, flat: true },
    });

    if (existing) {
      if (existing.status !== "active") {
        throw new UnauthorizedException({
          code: "account_locked",
          message: "Your account is not active. Contact your apartment admin.",
        });
      }
      const user = await this.prisma.user.update({
        where: { id: existing.id },
        data: {
          authId: remote.id,
          username: existing.username ?? (await this.freeUsername(username)),
          phone: existing.phone ?? (phone || null),
          whatsapp: existing.whatsapp || phone,
        },
        include: { apartment: true, flat: true },
      });
      return toPublicUser(user);
    }

    const apartment = await this.prisma.apartment.findUnique({ where: { id: apartmentId } });
    if (!apartment) {
      throw new BadRequestException({
        code: "apartment_required",
        message: "Pick your apartment again.",
      });
    }

    username = await this.freeUsername(username);
    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        username,
        phone: phone || null,
        whatsapp: phone,
        passwordHash: null,
        authId: remote.id,
        role: "resident",
        apartmentId: apartment.id,
      },
      include: { apartment: true, flat: true },
    });

    return toPublicUser(user);
  }

  // Username is our own field. Supabase Auth only knows the email address, so
  // the app asks the API for the email before it signs in with the password.
  async emailForUsername(usernameInput: string): Promise<string> {
    const username = normalizeUsername(usernameInput);
    if (!username) {
      throw new BadRequestException({ code: "username_required", message: "Enter your username." });
    }

    const user = await this.prisma.user.findUnique({ where: { username }, select: { email: true } });
    if (!user) {
      throw new NotFoundException({
        code: "username_not_found",
        message: "We could not find this username.",
      });
    }

    return user.email;
  }

  private async freeUsername(base: string): Promise<string> {
    const clean = base || `resident${randomBytes(2).toString("hex")}`;
    const taken = await this.prisma.user.findUnique({ where: { username: clean }, select: { id: true } });
    if (!taken) return clean;
    return `${clean}-${randomBytes(2).toString("hex")}`;
  }

  async createSession(userId: string): Promise<string> {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

    await this.prisma.session.create({ data: { token, userId, expiresAt } });
    return token;
  }

  async currentUser(token: string | null): Promise<PublicUser> {
    if (!token) {
      throw new UnauthorizedException({ code: "unauthorized", message: "Sign in to continue." });
    }

    const session = await this.prisma.session.findUnique({
      where: { token },
      include: { user: { include: { apartment: true, flat: true } } },
    });

    if (!session || session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException({ code: "unauthorized", message: "Sign in to continue." });
    }

    return toPublicUser(session.user);
  }

  async currentUserFromBearer(token: string | undefined): Promise<PublicUser> {
    return this.currentSupabaseUser(token ? `Bearer ${token}` : undefined);
  }

  // Revokes the Supabase refresh token so a stolen copy stops working.
  async endSupabaseSessions(authorization: string | undefined): Promise<void> {
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    const projectUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!token || !projectUrl || !anonKey) return;

    await fetch(`${projectUrl.replace(/\/+$/, "")}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: anonKey, authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  }

  async endSession(token: string | null): Promise<void> {
    if (!token) return;
    await this.prisma.session.deleteMany({ where: { token } });
  }
}
