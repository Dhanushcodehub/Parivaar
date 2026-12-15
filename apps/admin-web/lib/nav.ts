import type { IconName } from "../components/icons";

export type NavItem = { href: string; label: string; icon: IconName };
export type NavGroup = { title?: string; items: NavItem[] };

export const residentNav: NavGroup[] = [
  {
    items: [
      { href: "/dashboard", label: "Home", icon: "home" },
      { href: "/dashboard/complaints", label: "Complaints", icon: "wrench" },
      { href: "/dashboard/bill", label: "Maintenance", icon: "receipt" },
      { href: "/dashboard/notifications", label: "Notifications", icon: "bell" },
    ],
  },
  {
    title: "My home",
    items: [
      { href: "/dashboard/profile", label: "Profile", icon: "user" },
      { href: "/dashboard/flats", label: "My flats", icon: "building" },
      { href: "/dashboard/family", label: "Family members", icon: "users" },
      { href: "/dashboard/payments", label: "Payment history", icon: "wallet" },
      { href: "/dashboard/visitors", label: "Visitors", icon: "car" },
    ],
  },
  {
    title: "Community",
    items: [
      { href: "/dashboard/events", label: "Events", icon: "calendar" },
      { href: "/dashboard/workers", label: "Workers", icon: "star" },
      { href: "/dashboard/documents", label: "Documents", icon: "file" },
    ],
  },
  {
    title: "More",
    items: [
      { href: "/dashboard/settings", label: "Settings", icon: "settings" },
      { href: "/dashboard/help", label: "Help and support", icon: "help" },
      { href: "/admin", label: "Apartment admin", icon: "shield" },
    ],
  },
];

export const adminNav: NavGroup[] = [
  {
    items: [
      { href: "/admin", label: "Overview", icon: "grid" },
      { href: "/admin/residents", label: "Residents", icon: "users" },
      { href: "/admin/complaints", label: "Complaints", icon: "wrench" },
      { href: "/admin/bills", label: "Maintenance bills", icon: "receipt" },
    ],
  },
  {
    title: "Society setup",
    items: [
      { href: "/admin/towers", label: "Towers and flats", icon: "building" },
      { href: "/admin/invites", label: "Invites", icon: "ticket" },
      { href: "/admin/roles", label: "Roles and permissions", icon: "key" },
    ],
  },
  {
    title: "Run the society",
    items: [
      { href: "/admin/announcements", label: "Announcements", icon: "megaphone" },
      { href: "/admin/events", label: "Events", icon: "calendar" },
      { href: "/admin/workers", label: "Workers", icon: "star" },
      { href: "/admin/documents", label: "Documents", icon: "file" },
      { href: "/admin/visitors", label: "Visitors", icon: "car" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/admin/subscription", label: "Subscription", icon: "wallet" },
      { href: "/admin/audit", label: "Audit trail", icon: "shield" },
      { href: "/admin/settings", label: "Settings", icon: "settings" },
      { href: "/admin/help", label: "Help and support", icon: "help" },
    ],
  },
];

export const residentTabs: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/dashboard/complaints", label: "Complaints", icon: "wrench" },
  { href: "/dashboard/bill", label: "Maintenance", icon: "receipt" },
  { href: "/dashboard/events", label: "Events", icon: "calendar" },
  { href: "/dashboard/profile", label: "Profile", icon: "user" },
];

export const adminTabs: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "grid" },
  { href: "/admin/residents", label: "Residents", icon: "users" },
  { href: "/admin/complaints", label: "Complaints", icon: "wrench" },
  { href: "/admin/bills", label: "Bills", icon: "receipt" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];
