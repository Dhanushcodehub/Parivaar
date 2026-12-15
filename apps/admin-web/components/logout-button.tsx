"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Icon } from "./icons";

export function LogoutButton({ label = "Sign out" }: { label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout(): Promise<void> {
    setBusy(true);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="btn btn--outline btn--sm" type="button" onClick={handleLogout} disabled={busy}>
      <Icon name="logout" size={16} />
      {busy ? "Signing out" : label}
    </button>
  );
}
