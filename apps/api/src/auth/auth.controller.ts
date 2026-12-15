import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { loginSchema, registerSchema } from "@parivaar/validation";

import { AuthService } from "./auth.service";
import {
  clearSessionCookie,
  readCookie,
  SESSION_COOKIE,
  setSessionCookie,
  type RequestLike,
  type ResponseLike,
} from "./cookies";

function firstIssue(error: { issues: { message: string; path: PropertyKey[] }[] }): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: ResponseLike,
  ): Promise<{ user: unknown }> {
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ code: "validation_failed", message: firstIssue(parsed.error) });
    }

    const user = await this.auth.register(parsed.data);
    setSessionCookie(response, await this.auth.createSession(user.id));
    return { user };
  }

  @Post("login")
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: ResponseLike,
  ): Promise<{ user: unknown }> {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ code: "validation_failed", message: firstIssue(parsed.error) });
    }

    const user = await this.auth.login(parsed.data.email, parsed.data.password);
    setSessionCookie(response, await this.auth.createSession(user.id));
    return { user };
  }

  @Post("logout")
  async logout(
    @Req() request: RequestLike,
    @Res({ passthrough: true }) response: ResponseLike,
  ): Promise<{ ok: true }> {
    await this.auth.endSession(readCookie(request, SESSION_COOKIE));
    clearSessionCookie(response);
    return { ok: true };
  }

  @Get("me")
  async me(
    @Req() request: RequestLike,
    @Headers("authorization") authorization?: string,
  ): Promise<{ user: unknown }> {
    if (authorization?.startsWith("Bearer ")) {
      return { user: await this.auth.currentSupabaseUser(authorization) };
    }
    const user = await this.auth.currentUser(readCookie(request, SESSION_COOKIE));
    return { user };
  }

  // The phone app signs in with Supabase Auth. This returns the email address
  // for a username, because Supabase Auth has no username login.
  @Post("lookup")
  async lookup(@Body() body: { username?: string }): Promise<{ email: string }> {
    return { email: await this.auth.emailForUsername(body?.username ?? "") };
  }

  // Called after the email code is verified. It creates or updates the app
  // profile and links it to the Supabase user id.
  @Post("sync")
  async sync(@Headers("authorization") authorization?: string): Promise<{ user: unknown }> {
    return { user: await this.auth.currentSupabaseUser(authorization) };
  }

  @Post("supabase/signout")
  async supabaseSignout(@Headers("authorization") authorization?: string): Promise<{ ok: true }> {
    await this.auth.endSupabaseSessions(authorization);
    return { ok: true };
  }
}
