import { z } from "zod";

const phone = z.string().regex(/^[6-9]\d{9}$/, "Enter a 10 digit Indian mobile number");
const otp = z.string().regex(/^\d{6}$/, "Enter the 6 digit code");
const gmail = z
  .string()
  .trim()
  .regex(/^[^@\s]+@gmail\.com$/i, "Enter a Gmail address that ends with @gmail.com");
const password = z.string().min(8, "Use at least 8 characters").max(72);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: gmail,
  password,
  whatsapp: phone,
  apartmentId: z.string().min(1, "Select your apartment"),
});

export const loginSchema = z.object({
  email: gmail,
  password: z.string().min(1, "Enter your password"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const requestOtpSchema = z.object({
  phone,
});

export const verifyOtpSchema = z.object({
  phone,
  otp,
});

export const createComplaintSchema = z.object({
  apartmentId: z.string().min(1),
  category: z.enum([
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
  ]),
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(4000),
  flatId: z.string().min(1).optional(),
  isCommonArea: z.boolean().default(false),
  attachmentUrls: z.array(z.string().url()).max(10).default([]),
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum([
    "submitted",
    "under_review",
    "assigned",
    "in_progress",
    "on_hold",
    "resolved",
    "closed",
    "reopened",
  ]),
  note: z.string().max(2000).optional(),
});

export const createInvoiceSchema = z.object({
  apartmentId: z.string().min(1),
  flatId: z.string().min(1),
  periodStart: z.string().date(),
  periodEnd: z.string().date(),
  dueDate: z.string().date(),
  items: z
    .array(
      z.object({
        label: z.string().min(1).max(120),
        amountPaise: z.number().int().positive(),
      }),
    )
    .min(1),
});

export const createAnnouncementSchema = z.object({
  apartmentId: z.string().min(1),
  title: z.string().min(3).max(120),
  body: z.string().min(1).max(5000),
  audienceScope: z.enum(["apartment", "towers", "floors", "flats"]).default("apartment"),
  audienceIds: z.array(z.string()).default([]),
  residentType: z.enum(["all", "owners", "tenants", "committee"]).default("all"),
});

export const createEventSchema = z.object({
  apartmentId: z.string().min(1),
  title: z.string().min(3).max(120),
  description: z.string().min(1).max(5000),
  startsAt: z.string(),
  endsAt: z.string(),
  location: z.string().min(1),
  capacity: z.number().int().positive().optional(),
});

export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type CreateComplaintInput = z.infer<typeof createComplaintSchema>;
export type UpdateComplaintStatusInput = z.infer<typeof updateComplaintStatusSchema>;
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
