/**
 * Sign-in for the phone app.
 *
 * Supabase Auth holds the password and sends the email code. The API holds the
 * profile (username, apartment, phone) and checks the Supabase access token.
 *
 * Supabase Auth has no username login, so the app asks the API for the email
 * address of a username first, then signs in with the password.
 *
 * Without EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY the app
 * runs in demo mode: the same screens work, but no request leaves the phone.
 */

const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";
const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api/v1").replace(/\/+$/, "");

export const authConfigured = Boolean(supabaseUrl && supabaseKey);

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  email: string;
};

export type Profile = {
  id: string;
  name: string;
  username: string | null;
  email: string;
  phone: string | null;
  apartment: { id: string; name: string; city: string };
};

export type ApartmentOption = { id: string; name: string; city: string };

let session: AuthSession | null = null;
let profile: Profile | null = null;

export function currentProfile(): Profile | null {
  return profile;
}

export function currentSession(): AuthSession | null {
  return session;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

async function requestJson(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error("No internet connection. Try again.");
  }

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new Error("The server sent a bad reply. Try again.");
    }
  }

  if (!response.ok) {
    const detail =
      (data.msg as string) ??
      (data.message as string) ??
      (data.error_description as string) ??
      (data.error as string);
    throw new Error(detail || "The request failed. Try again.");
  }

  return data;
}

async function gotrue(path: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  if (!authConfigured) throw new Error("Supabase is not set up. Add the two Supabase keys to the app env file.");
  return requestJson(`${supabaseUrl}/auth/v1${path}`, {
    ...init,
    headers: {
      apikey: supabaseKey,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

function readSession(data: Record<string, unknown>, email: string): AuthSession {
  const accessToken = typeof data.access_token === "string" ? data.access_token : "";
  const refreshToken = typeof data.refresh_token === "string" ? data.refresh_token : "";
  if (!accessToken) throw new Error("Sign-in did not return a session. Try again.");
  return { accessToken, refreshToken, email };
}

/** Step 1: create the Supabase account. The email is not verified yet. */
export async function createAccount(input: {
  username: string;
  password: string;
  email: string;
  phone: string;
  apartmentId: string;
  apartmentName: string;
}): Promise<void> {
  const data = await gotrue("/signup", {
    method: "POST",
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      data: {
        username: input.username.trim().toLowerCase(),
        phone: input.phone.trim(),
        apartment_id: input.apartmentId,
        apartment_name: input.apartmentName,
        full_name: input.username.trim(),
      },
    }),
  });

  if (typeof data.access_token === "string") {
    session = readSession(data, input.email.trim().toLowerCase());
  }
}

/** Step 2: send the 6-digit code to the email address. */
export async function sendEmailCode(email: string): Promise<void> {
  await gotrue("/otp", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), create_user: false }),
  });
}

/** Step 3: check the code. A correct code returns a session. */
export async function verifyEmailCode(email: string, code: string): Promise<AuthSession> {
  const data = await gotrue("/verify", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" }),
  });
  session = readSession(data, email.trim().toLowerCase());
  return session;
}

/** Username login: the API gives the email, Supabase checks the password. */
export async function signInWithUsername(username: string, password: string): Promise<AuthSession> {
  const { email } = (await requestJson(`${apiUrl}/auth/lookup`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: username.trim().toLowerCase() }),
  })) as { email?: string };

  if (!email) throw new Error("We could not find this username.");

  const data = await gotrue("/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  session = readSession(data, email);
  return session;
}

/** Links the Supabase user to an app profile and returns it. */
export async function syncProfile(): Promise<Profile | null> {
  if (!session) return null;

  const data = await requestJson(`${apiUrl}/auth/sync`, {
    method: "POST",
    headers: { authorization: `Bearer ${session.accessToken}` },
  });

  profile = (data.user as Profile) ?? null;
  return profile;
}

export async function signOut(): Promise<void> {
  if (session) {
    await requestJson(`${apiUrl}/auth/supabase/signout`, {
      method: "POST",
      headers: { authorization: `Bearer ${session.accessToken}` },
    }).catch(() => undefined);
  }
  session = null;
  profile = null;
}

export async function fetchApartments(): Promise<ApartmentOption[]> {
  try {
    const data = await requestJson(`${apiUrl}/apartments`, { method: "GET" });
    const list = data.apartments as ApartmentOption[] | undefined;
    if (Array.isArray(list) && list.length > 0) return list;
  } catch {
    // The list is a convenience. The screen shows sample names in demo mode.
  }
  return [];
}

export { messageOf };
