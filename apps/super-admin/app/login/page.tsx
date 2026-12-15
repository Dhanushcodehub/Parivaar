"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Icon } from "../../components/icons";
import { LogoMark } from "../../components/logo";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setBusy(true);
    router.push("/dashboard");
  }

  return (
    <main className="sa-login">
      <form className="sa-login__card" onSubmit={handleSubmit}>
        <div className="row">
          <LogoMark size={44} />
          <div>
            <p style={{ font: "800 22px var(--heading)", letterSpacing: "-0.03em" }}>Parivaar</p>
            <p className="small muted">Platform console</p>
          </div>
        </div>

        <h1 style={{ fontSize: 32, marginTop: 10 }}>Log in</h1>
        <p className="muted small" style={{ marginBottom: 8 }}>
          Create communities, assign admins and watch the platform. This is a demo console.
        </p>

        <div>
          <label className="sa-login__label" htmlFor="email">
            Work email
          </label>
          <div className="sa-login__field">
            <Icon name="lock" size={17} />
            <input
              id="email"
              className="sa-login__input"
              type="email"
              defaultValue="founder@parivaar.app"
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <label className="sa-login__label" htmlFor="password">
            Password
          </label>
          <div className="sa-login__field">
            <Icon name="key" size={17} />
            <input
              id="password"
              className="sa-login__input"
              type="password"
              defaultValue="parivaar123"
              autoComplete="current-password"
            />
          </div>
        </div>

        <button className="btn btn--block" type="submit" disabled={busy} style={{ marginTop: 6 }}>
          {busy ? "Opening…" : "Log in"}
          {!busy ? <Icon name="arrowUpRight" size={18} /> : null}
        </button>

        <p className="small muted" style={{ textAlign: "center" }}>
          Demo console. Production uses the platform account with two-factor sign-in.
        </p>
        <Link className="small muted" href="/dashboard" style={{ textAlign: "center" }}>
          Skip and look around
        </Link>
      </form>
    </main>
  );
}
