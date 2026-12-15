import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "../../components/icons";
import { Logo } from "../../components/logo";
import { SideNav } from "../../components/nav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sa-shell">
      <aside className="sa-side">
        <Link href="/dashboard" aria-label="Parivaar platform">
          <Logo size={36} />
        </Link>

        <SideNav />

        <div className="sa-side__foot">
          <div className="row" style={{ background: "rgba(255,255,255,0.08)", borderRadius: 18, padding: 10 }}>
            <span className="tile tile--sm tile--sun">SA</span>
            <div className="grow">
              <p style={{ fontWeight: 700, fontSize: 13 }}>Platform admin</p>
              <p className="small" style={{ color: "#9c988d" }}>
                Founders desk
              </p>
            </div>
          </div>
          <Link
            className="sa-link"
            href="/login"
            style={{ border: "1.5px solid rgba(255,255,255,0.2)", justifyContent: "center" }}
          >
            <Icon name="logout" size={16} /> Sign out
          </Link>
        </div>
      </aside>

      <main className="sa-main">
        <header className="sa-top">
          <div>
            <p className="sa-top__title">Parivaar platform</p>
            <p className="sa-top__meta">Private apartment data stays private. Every look is logged.</p>
          </div>
          <div className="row">
            <Link className="tile tile--sm tile--ink" href="/dashboard/support" aria-label="Support">
              <Icon name="help" size={17} />
            </Link>
            <Link className="tile tile--sm tile--sun" href="/dashboard/settings" aria-label="Settings">
              <Icon name="settings" size={17} />
            </Link>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
