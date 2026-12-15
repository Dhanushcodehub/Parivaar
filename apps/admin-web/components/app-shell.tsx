import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "./logo";
import { Icon } from "./icons";
import { BottomBar, SideNav } from "./nav";
import { LogoutButton } from "./logout-button";
import { initialsOf, requireUser } from "../lib/guard";
import type { NavGroup, NavItem } from "../lib/nav";
import { residentTabs } from "../lib/nav";

export async function AppShell({
  groups,
  tabs = residentTabs,
  roleLabel,
  children,
}: {
  groups: NavGroup[];
  tabs?: NavItem[];
  roleLabel?: string;
  children: ReactNode;
}) {
  const user = await requireUser();
  const initials = initialsOf(user.name);
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <div className="shell">
        <aside className="side">
          <Link href="/" aria-label="Parivaar home">
            <Logo size={36} />
          </Link>

          <SideNav groups={groups} />

          <div className="side__foot">
            <div className="side__me">
              <span className="avatar" style={{ width: 38, height: 38 }}>
                {initials}
              </span>
              <div className="grow" style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user.name}
                </p>
                <p className="small muted">
                  {roleLabel ?? (user.role === "ADMIN" ? "Apartment admin" : "Resident")}
                </p>
              </div>
            </div>
            <LogoutButton />
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div className="topbar__who">
              <span className="avatar">{initials}</span>
              <div>
                <p className="topbar__name">Namaste, {firstName}</p>
                <p className="topbar__meta">
                  {user.apartment.name} · B-402
                  <Icon name="chevronDown" size={13} />
                </p>
              </div>
            </div>
            <div className="topbar__actions">
              <Link className="iconbtn" href="/dashboard/help" aria-label="Search">
                <Icon name="search" size={20} />
              </Link>
              <Link className="iconbtn iconbtn--ink" href="/dashboard/notifications" aria-label="Notifications">
                <Icon name="bell" size={20} />
              </Link>
            </div>
          </header>

          {children}
        </main>
      </div>
      <BottomBar items={tabs} />
    </>
  );
}
