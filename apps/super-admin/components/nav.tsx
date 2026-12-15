"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "./icons";

type Item = { href: string; label: string; icon: IconName };

const groups: { title?: string; items: Item[] }[] = [
  {
    title: "Platform",
    items: [
      { href: "/dashboard", label: "Overview", icon: "grid" },
      { href: "/dashboard/communities", label: "Communities", icon: "building" },
      { href: "/dashboard/communities/new", label: "Create community", icon: "plus" },
      { href: "/dashboard/admins", label: "Administrators", icon: "users" },
    ],
  },
  {
    title: "Money",
    items: [
      { href: "/dashboard/subscriptions", label: "Subscriptions", icon: "wallet" },
      { href: "/dashboard/payments", label: "Payments", icon: "receipt" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/dashboard/monitor", label: "Monitor", icon: "eye" },
      { href: "/dashboard/support", label: "Support", icon: "help" },
      { href: "/dashboard/reports", label: "Reports", icon: "file" },
      { href: "/dashboard/audit", label: "Audit log", icon: "shield" },
    ],
  },
  {
    title: "Account",
    items: [{ href: "/dashboard/settings", label: "Global settings", icon: "settings" }],
  },
];

export function SideNav() {
  const pathname = usePathname();
  return (
    <nav className="sa-nav" aria-label="Platform">
      {groups.map((group) => (
        <div key={group.title} style={{ display: "contents" }}>
          <p className="sa-nav__group">{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sa-link${pathname === item.href ? " sa-link--active" : ""}`}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
