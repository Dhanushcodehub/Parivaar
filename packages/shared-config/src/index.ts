import type { ComplaintCategory, ComplaintStatus, PermissionKey, Priority } from "@parivaar/shared-types";

export const APP_NAME = "Parivaar";
export const API_VERSION = "v1";

/** Complaint categories shown in the resident app. */
export const COMPLAINT_CATEGORIES: readonly ComplaintCategory[] = [
  "plumbing",
  "electrical",
  "housekeeping",
  "lift",
  "security",
  "water_supply",
  "parking",
  "common_area",
  "maintenance",
  "other",
];

/** Allowed status moves for a complaint. */
export const COMPLAINT_TRANSITIONS: Readonly<Record<ComplaintStatus, readonly ComplaintStatus[]>> = {
  submitted: ["under_review", "assigned", "closed"],
  under_review: ["assigned", "on_hold", "closed"],
  assigned: ["in_progress", "on_hold", "closed"],
  in_progress: ["on_hold", "resolved", "closed"],
  on_hold: ["in_progress", "assigned", "closed"],
  resolved: ["closed", "reopened"],
  closed: ["reopened"],
  reopened: ["under_review", "assigned", "closed"],
};

export const COMPLAINT_PRIORITIES: readonly Priority[] = ["low", "medium", "high", "urgent"];

/** Default committee roles (PRD 4.3). */
export const DEFAULT_ROLES: readonly { name: string; permissions: readonly PermissionKey[] }[] = [
  { name: "President", permissions: ["complaint.view", "complaint.manage", "announcement.create", "report.finance.view", "resident.manage"] },
  { name: "Secretary", permissions: ["complaint.view", "announcement.create", "event.manage", "resident.manage"] },
  { name: "Treasurer", permissions: ["invoice.view", "invoice.create", "payment.reconcile", "report.finance.view"] },
  { name: "Maintenance Secretary", permissions: ["complaint.view", "complaint.manage", "document.manage"] },
  { name: "Cultural Secretary", permissions: ["announcement.create", "event.manage"] },
  { name: "Facility Manager", permissions: ["complaint.view", "complaint.manage", "document.manage", "worker.manage"] },
  { name: "Apartment Admin", permissions: ["resident.manage", "role.manage", "complaint.manage", "invoice.create", "announcement.create"] },
];

export function permissionsOf(roles: readonly { permissions: readonly PermissionKey[] }[]): Set<PermissionKey> {
  const result = new Set<PermissionKey>();
  for (const role of roles) {
    for (const permission of role.permissions) result.add(permission);
  }
  return result;
}
