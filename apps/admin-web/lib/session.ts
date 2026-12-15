export const API_BASE = (process.env.API_BASE_URL ?? "http://127.0.0.1:4000/api/v1").replace(/\/$/, "");

export const SESSION_COOKIE = "parivaar_session";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: string;
  apartment: { id: string; name: string; city: string };
};

/** Ask the API who owns the session cookie of this browser. */
export async function fetchCurrentUser(cookieHeader: string): Promise<SessionUser | null> {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { user: SessionUser };
    return data.user;
  } catch {
    return null;
  }
}
