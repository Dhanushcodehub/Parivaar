import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { fetchCurrentUser, type SessionUser } from "./session";

export async function requireUser(): Promise<SessionUser> {
  const store = await cookies();
  const cookieHeader = store
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");
  const user = await fetchCurrentUser(cookieHeader);
  if (!user) redirect("/login");
  return user;
}

export function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}
