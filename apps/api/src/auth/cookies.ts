export const SESSION_COOKIE = "parivaar_session";
export const SESSION_DAYS = 7;

export type RequestLike = {
  headers: { cookie?: string };
};

export type ResponseLike = {
  setHeader(name: string, value: string): void;
};

function serialize(name: string, value: string, maxAgeSeconds: number): string {
  const parts = [
    `${name}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.COOKIE_SECURE === "true") {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function readCookie(request: RequestLike, name: string): string | null {
  const header = request.headers.cookie;
  if (!header) return null;

  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }

  return null;
}

export function setSessionCookie(response: ResponseLike, token: string): void {
  response.setHeader("Set-Cookie", serialize(SESSION_COOKIE, token, SESSION_DAYS * 24 * 60 * 60));
}

export function clearSessionCookie(response: ResponseLike): void {
  response.setHeader("Set-Cookie", serialize(SESSION_COOKIE, "", 0));
}
