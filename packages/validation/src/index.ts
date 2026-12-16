import { z } from "zod";

const phone = z.string().regex(/^[6-9]\d{9}$/, "Enter a 10 digit Indian mobile number");
const otp = z.string().regex(/^\d{6}$/, "Enter the 6 digit code");
const email = z.string().trim().email("Enter a valid email address");
const password = z.string().min(8, "Use at least 8 characters").max(72);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email,
  password,
  whatsapp: phone,
  apartmentId: z.string().min(1, "Select your apartment"),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const requestOtpSchema = z.object({ phone });
export const verifyOtpSchema = z.object({ phone, otp });

/* ------------------------------- complaints ------------------------------- */

export const complaintCategories = [
  "Plumbing",
  "Electrical",
  "Lift",
  "Security",
  "Parking",
  "Housekeeping",
  "Water supply",
  "Common area",
  "Other",
] as const;

export const complaintStatuses = [
  "Submitted",
  "Under review",
  "Assigned",
  "In progress",
  "On hold",
  "Resolved",
  "Closed",
  "Reopened",
] as const;

export const createComplaintSchema = z.object({
  title: z.string().trim().min(3, "Describe the problem in a few words").max(120),
  category: z.string().trim().min(1).max(40),
  description: z.string().trim().max(4000).default(""),
  flatLabel: z.string().trim().max(40).optional(),
  flatId: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
  isCommonArea: z.boolean().default(false),
  attachmentUrls: z.array(z.string().url()).max(10).default([]),
});

export const updateComplaintSchema = z.object({
  status: z.enum(complaintStatuses).optional(),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
  assignedTo: z.string().trim().max(80).optional(),
  note: z.string().trim().max(2000).optional(),
});

export const complaintNoteSchema = z.object({
  body: z.string().trim().min(1, "Write a note").max(2000),
  internal: z.boolean().default(false),
});

/* --------------------------------- billing -------------------------------- */

export const invoiceItemSchema = z.object({
  label: z.string().trim().min(1).max(120),
  amountPaise: z.number().int().positive(),
});

export const createInvoiceSchema = z.object({
  flatId: z.string().optional(),
  flatLabel: z.string().trim().min(1).max(40).optional(),
  period: z.string().trim().min(2).max(40),
  dueDate: z.string().min(1),
  dueLabel: z.string().trim().max(40).optional(),
  items: z.array(invoiceItemSchema).min(1, "Add at least one line item"),
  note: z.string().trim().max(500).default(""),
}).refine((v) => v.flatId || v.flatLabel, { message: "Select a flat" });

export const createPaymentSchema = z.object({
  invoiceId: z.string().optional(),
  amountPaise: z.number().int().positive().optional(),
  method: z.enum(["UPI", "Card", "Net banking", "Cash"]).default("UPI"),
});
export const confirmPaymentSchema = z.object({
  gatewayOrderId: z.string().optional(),
  gatewayPaymentId: z.string().optional(),
  signature: z.string().optional(),
});

/* ------------------------------- announcements ---------------------------- */

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(1).max(5000),
  tag: z.string().trim().max(60).default(""),
  audienceScope: z.enum(["apartment", "towers", "floors", "flats"]).default("apartment"),
  residentType: z.enum(["all", "owners", "tenants", "committee"]).default("all"),
  bg: z.string().trim().max(20).default("#FF6A33"),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(5000).default(""),
  dateLabel: z.string().trim().min(1).max(40),
  timeLabel: z.string().trim().min(1).max(40),
  place: z.string().trim().min(1).max(80),
  startsAt: z.string().min(1),
  endsAt: z.string().optional(),
  capacity: z.number().int().positive().max(100000).default(100),
  bg: z.string().trim().max(20).default("#CDEB6C"),
});

export const registerEventSchema = z.object({
  people: z.number().int().min(1).max(10).default(1),
  note: z.string().trim().max(500).default(""),
});

/* ------------------------------- workers ---------------------------------- */

export const createWorkerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  job: z.string().trim().min(2).max(40),
  phone: z.string().trim().max(20).optional(),
  area: z.string().trim().max(80).default(""),
  years: z.number().int().min(0).max(60).default(0),
  languages: z.string().trim().max(120).default("Hindi"),
  hours: z.string().trim().max(120).default(""),
  rating: z.number().min(0).max(5).default(4.5),
  jobsDone: z.number().int().min(0).default(0),
  verified: z.boolean().default(false),
  status: z.enum(["active", "review", "waiting"]).default("active"),
  tone: z.string().trim().max(20).default("#ACCBFF"),
});

export const workerQuoteSchema = z.object({ text: z.string().trim().min(3).max(500) });
export const workerReportSchema = z.object({ reason: z.string().trim().min(3).max(1000) });

/* ------------------------------- documents -------------------------------- */

export const createDocumentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  meta: z.string().trim().max(120).default(""),
  category: z.string().trim().max(60).default("General"),
  access: z.string().trim().max(60).default("All"),
  tone: z.string().trim().max(20).default("#B7A5FF"),
  fileUrl: z.string().trim().max(500).optional(),
});

/* --------------------------- visitors and family -------------------------- */

export const createVisitorSchema = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(["Guest", "Delivery", "Service", "Cab"]).default("Guest"),
  flatLabel: z.string().trim().max(40).optional(),
  expectedAt: z.string().optional(),
});

export const createFamilySchema = z.object({
  name: z.string().trim().min(2).max(80),
  relation: z.string().trim().min(2).max(40),
  flatLabel: z.string().trim().max(40).optional(),
  tone: z.string().trim().max(20).default("#B7A5FF"),
});

/* ------------------------------- amenities -------------------------------- */

export const createBookingSchema = z.object({
  kind: z.enum(["gym", "pool", "court", "guestRoom"]),
  name: z.string().trim().min(1).max(80).optional(),
  dateLabel: z.string().trim().min(1).max(40),
  slot: z.string().trim().min(1).max(40),
  players: z.string().trim().max(120).default(""),
  amountPaise: z.number().int().min(0).optional(),
});

export const updateAmenitySchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  meta: z.string().trim().max(160).optional(),
  capacity: z.number().int().positive().max(10000).optional(),
  pricePaise: z.number().int().min(0).optional(),
  openTime: z.string().trim().max(40).optional(),
  closeTime: z.string().trim().max(40).optional(),
});

/* ------------------------------- daily help ------------------------------- */

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(40),
  meta: z.string().trim().max(120).default(""),
  rating: z.number().min(0).max(5).default(4.5),
  flatsCount: z.number().int().min(0).default(0),
  tone: z.string().trim().max(20).default("#CDEB6C"),
  phone: z.string().trim().max(20).optional(),
  idVerified: z.boolean().default(false),
});

export const attendanceSchema = z.object({
  staffId: z.string().min(1),
  date: z.string().min(1),
  status: z.enum(["present", "absent", "late", "leave"]).default("present"),
  note: z.string().trim().max(200).default(""),
});

export const salarySchema = z.object({
  staffId: z.string().min(1),
  month: z.string().trim().min(2).max(40),
  amountPaise: z.number().int().positive(),
  method: z.enum(["UPI", "Cash"]).default("UPI"),
  paidOn: z.string().trim().max(40).default(""),
});

export const staffNoticeSchema = z.object({
  staffId: z.string().min(1),
  title: z.string().trim().min(2).max(200),
});

/* --------------------------------- parcels -------------------------------- */

export const createParcelSchema = z.object({
  flatLabel: z.string().trim().min(1).max(40),
  courier: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(120),
  shelf: z.string().trim().max(40).default("Desk"),
  packages: z.number().int().min(1).max(50).default(1),
});

export const collectParcelSchema = z.object({
  code: z.string().trim().min(1).max(12),
  collectedBy: z.string().trim().max(80).optional(),
});

/* ------------------------------- essentials ------------------------------- */

export const createSubscriptionSchema = z.object({
  itemName: z.string().trim().min(2).max(80),
  plan: z.enum(["Daily", "Alternate", "Weekly"]).default("Daily"),
  pricePaise: z.number().int().positive(),
  priceLabel: z.string().trim().max(60).default(""),
  vendor: z.string().trim().max(80).optional(),
});

export const pauseSubscriptionSchema = z.object({
  from: z.string().min(1),
  until: z.string().min(1),
});

/* ------------------------------- lost found ------------------------------- */

export const createLostFoundSchema = z.object({
  title: z.string().trim().min(2).max(120),
  type: z.enum(["Lost", "Found"]),
  place: z.string().trim().min(1).max(120),
  detail: z.string().trim().max(2000).default(""),
  heldAt: z.string().trim().max(200).optional(),
});

export const updateLostFoundSchema = z.object({
  status: z.enum(["open", "verify", "hidden", "returned"]).optional(),
});

/* ---------------------------------- admin --------------------------------- */

export const createTowerSchema = z.object({
  name: z.string().trim().min(1).max(60),
  floors: z.number().int().min(1).max(200),
});

export const createFlatSchema = z.object({
  towerId: z.string().optional(),
  number: z.string().trim().min(1).max(20),
  floor: z.number().int().min(0).max(200).default(1),
  type: z.string().trim().max(40).default("2 BHK"),
  areaSqft: z.number().int().positive().optional(),
  status: z.enum(["self", "rented", "vacant", "under_maintenance"]).default("vacant"),
});

export const updateResidentSchema = z.object({
  status: z.enum(["active", "invited", "suspended", "pending", "locked"]).optional(),
  role: z.enum(["resident", "admin", "super_admin"]).optional(),
  flatId: z.string().nullable().optional(),
});

export const inviteResidentSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phone.optional(),
  email,
  flatLabel: z.string().trim().max(40).optional(),
  role: z.enum(["resident", "admin"]).default("resident"),
});

export const roleSchema = z.object({
  name: z.string().trim().min(2).max(40),
  permissions: z.array(z.string().trim().max(60)).max(30).default([]),
});
export const updateRoleSchema = z.object({
  permissions: z.array(z.string().trim().max(60)).max(30),
});

export const committeeMemberSchema = z.object({
  role: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(80),
  flatLabel: z.string().trim().max(40).default(""),
});

export const updateApartmentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  city: z.string().trim().max(80).optional(),
  addressLine1: z.string().trim().max(160).optional(),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(10).optional(),
  contactPhone: z.string().trim().max(20).optional(),
  contactEmail: z.string().trim().max(120).optional(),
  status: z.enum(["active", "onboarding", "trial", "due"]).optional(),
  plan: z.enum(["Trial", "Standard", "Plus"]).optional(),
  planRenewsAt: z.string().optional(),
});

export const createApartmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  inviteCode: z.string().trim().min(3).max(30).optional(),
  addressLine1: z.string().trim().max(160).optional(),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(10).optional(),
  contactPhone: z.string().trim().max(20).optional(),
  contactEmail: z.string().trim().max(120).optional(),
  plan: z.enum(["Trial", "Standard", "Plus"]).default("Trial"),
});

export const inviteAdminSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: phone.optional(),
  apartmentId: z.string().min(1),
});

export const createTicketSchema = z.object({
  title: z.string().trim().min(3).max(160),
  tag: z.enum(["High", "Medium", "Low"]).default("Medium"),
  apartmentId: z.string().optional(),
});

/* ------------------------------ profile / me ------------------------------ */

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9._-]+$/, "Use letters, numbers, dot, dash or underscore").optional(),
});

export const updateSettingsSchema = z.object({
  pushAlerts: z.boolean().optional(),
  whatsappUpdates: z.boolean().optional(),
  language: z.string().trim().max(30).optional(),
  showPhone: z.boolean().optional(),
  privacy: z.string().trim().max(80).optional(),
});
