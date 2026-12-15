/** Shared domain types. Every record owned by an apartment carries `apartmentId`. */

export type Id = string;
export type ISODateString = string;

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/* ---------------------------------- users --------------------------------- */

export type UserStatus = "active" | "invited" | "suspended" | "deleted";

export interface User {
  id: Id;
  phone: string;
  name: string;
  email?: string;
  status: UserStatus;
  createdAt: ISODateString;
}

/* -------------------------------- apartment ------------------------------- */

export interface Apartment {
  id: Id;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  logoUrl?: string;
  contactPhone?: string;
  contactEmail?: string;
  createdAt: ISODateString;
}

export type MembershipRole = "owner" | "tenant" | "family_member";
export type MembershipStatus = "invited" | "pending" | "active" | "removed";

export interface ApartmentMembership {
  id: Id;
  apartmentId: Id;
  userId: Id;
  flatId?: Id;
  role: MembershipRole;
  status: MembershipStatus;
  approvedAt?: ISODateString;
  createdAt: ISODateString;
}

export interface Tower {
  id: Id;
  apartmentId: Id;
  name: string;
  floors: number;
}

export type FlatStatus = "occupied" | "vacant" | "under_maintenance";

export interface Flat {
  id: Id;
  apartmentId: Id;
  towerId: Id;
  number: string;
  floor: number;
  areaSqft?: number;
  status: FlatStatus;
}

export interface FlatResident {
  id: Id;
  flatId: Id;
  userId: Id;
  role: MembershipRole;
  isPrimary: boolean;
}

/* ----------------------------- roles and access --------------------------- */

export type PermissionKey =
  | "complaint.view"
  | "complaint.manage"
  | "invoice.view"
  | "invoice.create"
  | "payment.reconcile"
  | "announcement.create"
  | "event.manage"
  | "report.finance.view"
  | "resident.manage"
  | "role.manage"
  | "document.manage"
  | "worker.manage";

export interface Role {
  id: Id;
  apartmentId: Id;
  name: string;
  isDefault: boolean;
  permissions: PermissionKey[];
}

export interface RoleAssignment {
  id: Id;
  apartmentId: Id;
  userId: Id;
  roleId: Id;
  assignedAt: ISODateString;
}

/* -------------------------------- complaints ------------------------------ */

export type ComplaintCategory =
  | "plumbing"
  | "electrical"
  | "housekeeping"
  | "lift"
  | "security"
  | "water_supply"
  | "parking"
  | "common_area"
  | "maintenance"
  | "other";

export type ComplaintStatus =
  | "submitted"
  | "under_review"
  | "assigned"
  | "in_progress"
  | "on_hold"
  | "resolved"
  | "closed"
  | "reopened";

export type Priority = "low" | "medium" | "high" | "urgent";

export interface Complaint {
  id: Id;
  apartmentId: Id;
  raisedByUserId: Id;
  flatId?: Id;
  isCommonArea: boolean;
  category: ComplaintCategory;
  title: string;
  description: string;
  status: ComplaintStatus;
  priority: Priority;
  assignedToUserId?: Id;
  attachmentUrls: string[];
  resolvedAt?: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ComplaintComment {
  id: Id;
  complaintId: Id;
  authorUserId: Id;
  body: string;
  isInternal: boolean;
  createdAt: ISODateString;
}

/* -------------------------------- billing --------------------------------- */

export type InvoiceStatus = "draft" | "issued" | "partially_paid" | "paid" | "overdue" | "cancelled";

export interface InvoiceItem {
  id: Id;
  invoiceId: Id;
  label: string;
  amountPaise: number;
}

export interface MaintenanceInvoice {
  id: Id;
  apartmentId: Id;
  flatId: Id;
  number: string;
  periodStart: ISODateString;
  periodEnd: ISODateString;
  dueDate: ISODateString;
  status: InvoiceStatus;
  items: InvoiceItem[];
  totalPaise: number;
  paidPaise: number;
  createdAt: ISODateString;
}

export type PaymentStatus = "created" | "pending" | "succeeded" | "failed" | "refunded";

export interface Payment {
  id: Id;
  apartmentId: Id;
  invoiceId: Id;
  userId: Id;
  gateway: "razorpay" | "cashfree";
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  amountPaise: number;
  status: PaymentStatus;
  receiptUrl?: string;
  createdAt: ISODateString;
}

/* ----------------------------- announcements ------------------------------ */

export type AudienceScope = "apartment" | "towers" | "floors" | "flats";
export type AudienceResidentType = "all" | "owners" | "tenants" | "committee";

export interface Announcement {
  id: Id;
  apartmentId: Id;
  title: string;
  body: string;
  audienceScope: AudienceScope;
  audienceIds: Id[];
  residentType: AudienceResidentType;
  publishedAt?: ISODateString;
  authorUserId: Id;
  createdAt: ISODateString;
}

/* --------------------------------- events --------------------------------- */

export type EventStatus = "draft" | "published" | "cancelled" | "completed";

export interface CommunityEvent {
  id: Id;
  apartmentId: Id;
  title: string;
  description: string;
  startsAt: ISODateString;
  endsAt: ISODateString;
  location: string;
  imageUrl?: string;
  capacity?: number;
  status: EventStatus;
  registrations: number;
}

export interface EventRegistration {
  id: Id;
  eventId: Id;
  userId: Id;
  status: "confirmed" | "cancelled";
  createdAt: ISODateString;
}

/* ------------------------------- worker directory ------------------------- */

export type WorkerCategory =
  | "electrician"
  | "plumber"
  | "carpenter"
  | "housekeeping"
  | "cook"
  | "driver"
  | "security"
  | "appliance_repair";

export type WorkerVisibility = "apartment" | "selected_apartments" | "all";

export interface WorkerListing {
  id: Id;
  workerId: Id;
  apartmentId: Id;
  name: string;
  category: WorkerCategory;
  phone?: string;
  serviceArea?: string;
  languages: string[];
  experienceYears?: number;
  availability?: string;
  visibility: WorkerVisibility;
  visibleApartmentIds: Id[];
  verificationStatus: "unverified" | "verified";
  recommendationCount: number;
  consentGivenAt?: ISODateString;
}

/* -------------------------------- documents ------------------------------- */

export interface ApartmentDocument {
  id: Id;
  apartmentId: Id;
  title: string;
  category: string;
  fileUrl: string;
  visibleRoleIds: Id[];
  createdAt: ISODateString;
}

/* -------------------------------- audit ---------------------------------- */

export interface AuditLogEntry {
  id: Id;
  apartmentId?: Id;
  actorUserId: Id;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  createdAt: ISODateString;
}
