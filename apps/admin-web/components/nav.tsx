"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "./icons";
import type { NavGroup, NavItem } from "../lib/nav";

function isActive(pathname: string, href: string): boolean {
  return pathname === href;
}

export function SideNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  return (
    <nav className="side__nav" aria-label="Main">
      {groups.map((group, index) => (
        <div key={group.title ?? index} style={{ display: "contents" }}>
          {group.title ? <p className="side__group">{group.title}</p> : null}
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`side__link${isActive(pathname, item.href) ? " side__link--active" : ""}`}
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

export function BottomBar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="bottombar" aria-label="Quick links">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={isActive(pathname, item.href) ? "on" : ""}
          aria-label={item.label}
        >
          <Icon name={item.icon} size={22} />
        </Link>
      ))}
    </nav>
  );
}
