import type { IconName } from "./icons";
import type { Session } from "./types";

export const session: Session = {
  name: "Priya Sharma",
  phone: "+91\u00A098765\u00A043210",
  flat: "B-402",
  apartment: "Green Meadows",
};

export type Complaint = {
  id: string;
  title: string;
  flat: string;
  category: string;
  status: string;
  note: string;
  raised: string;
  assigned: string;
};

export const complaints: Complaint[] = [
  {
    id: "CMP-1042",
    title: "Kitchen sink leak",
    flat: "B-402",
    category: "Plumbing",
    status: "In progress",
    note: "Plumber today, 4 PM",
    raised: "18 Dec",
    assigned: "Ramesh (Plumber)",
  },
  {
    id: "CMP-1039",
    title: "Corridor light not working",
    flat: "B-402",
    category: "Electrical",
    status: "Under review",
    note: "Waiting for committee review",
    raised: "17 Dec",
    assigned: "Not assigned",
  },
  {
    id: "CMP-1028",
    title: "Water seepage in bedroom",
    flat: "B-402",
    category: "Plumbing",
    status: "Reopened",
    note: "Reopened on 14 Dec",
    raised: "9 Dec",
    assigned: "Ramesh (Plumber)",
  },
  {
    id: "CMP-1031",
    title: "Parking slot blocked",
    flat: "B-402",
    category: "Parking",
    status: "Resolved",
    note: "Resolved on 13 Dec",
    raised: "12 Dec",
    assigned: "Security desk",
  },
];

export const statusTone: Record<string, { bg: string; color: string }> = {
  Submitted: { bg: "#ACCBFF", color: "#141414" },
  "Under review": { bg: "#B7A5FF", color: "#141414" },
  Assigned: { bg: "#FFC45C", color: "#141414" },
  "In progress": { bg: "#FF6A33", color: "#141414" },
  "On hold": { bg: "#E4DFD2", color: "#141414" },
  Resolved: { bg: "#CDEB6C", color: "#141414" },
  Closed: { bg: "#E4DFD2", color: "#141414" },
  Reopened: { bg: "#FFB3A0", color: "#141414" },
};

export type Notif = {
  title: string;
  text: string;
  time: string;
  group: "Today" | "Earlier";
  icon: IconName;
  tone: string;
};

export const notifications: Notif[] = [
  { title: "Complaint update", text: "CMP-1042 in progress", time: "10:12", group: "Today", icon: "wrench", tone: "#B7A5FF" },
  { title: "Announcement", text: "Water off tomorrow", time: "9:00", group: "Today", icon: "megaphone", tone: "#FF6A33" },
  { title: "Bill generated", text: "December, ₹4,250", time: "8:00", group: "Today", icon: "receipt", tone: "#CDEB6C" },
  { title: "Payment successful", text: "Receipt is ready", time: "12 Nov", group: "Earlier", icon: "check", tone: "#ACCBFF" },
  { title: "Event reminder", text: "Meeting at 6 PM", time: "8 Nov", group: "Earlier", icon: "calendar", tone: "#FFC45C" },
];

export const apartments = [
  { name: "Green Meadows", meta: "Pune · B-402 · Owner", tone: "#FF6A33", state: "selected" },
  { name: "Lakeview Heights", meta: "Bengaluru · A-1103 · Family", tone: "#ACCBFF", state: "open" },
  { name: "Sunrise Enclave", meta: "Flat 12 · Awaiting approval", tone: "#FFFFFF", state: "waiting" },
];

export const flats = [
  {
    label: "Owner, self-occupied",
    id: "B-402",
    lines: ["Green Meadows · Current", "Floor 4 · 2 BHK · 1,180 sq ft"],
    bg: "#FF6A33",
  },
  {
    label: "Owner, rented",
    id: "C-105",
    lines: ["Green Meadows", "Floor 1 · 1 BHK · Tenant: Rahul"],
    bg: "#B7A5FF",
  },
  {
    label: "Family member",
    id: "A-1103",
    lines: ["Lakeview Heights", "Whitefield, Bengaluru"],
    bg: "#ACCBFF",
  },
];

export const billLines = [
  ["Maintenance charges", "₹2,900"],
  ["Sinking fund", "₹600"],
  ["Water charges", "₹450"],
  ["Clubhouse and common area", "₹300"],
];

export const payments = [
  { month: "November 2026", amount: "₹4,250", method: "UPI", date: "4 Nov" },
  { month: "October 2026", amount: "₹4,250", method: "Razorpay", date: "6 Oct" },
  { month: "September 2026", amount: "₹4,100", method: "UPI", date: "3 Sep" },
];

export const events = [
  { title: "Winter carnival", date: "19 Dec", time: "5:00 PM", place: "Lawn", going: 84, bg: "#CDEB6C" },
  { title: "Committee meeting", date: "21 Dec", time: "6:00 PM", place: "Clubhouse", going: 12, bg: "#B7A5FF" },
  { title: "Clean-up drive", date: "28 Dec", time: "8:00 AM", place: "Tower B lobby", going: 31, bg: "#ACCBFF" },
  { title: "New year potluck", date: "31 Dec", time: "7:30 PM", place: "Rooftop", going: 120, bg: "#FFC45C" },
];

export const workers = [
  { name: "Ramesh Yadav", job: "Plumber", rating: "4.8", jobs: 46, tone: "#B7A5FF" },
  { name: "Suresh Pawar", job: "Electrician", rating: "4.7", jobs: 38, tone: "#FFC45C" },
  { name: "Lata Kamble", job: "House help", rating: "4.9", jobs: 71, tone: "#CDEB6C" },
  { name: "Imran Khan", job: "Carpenter", rating: "4.6", jobs: 23, tone: "#ACCBFF" },
  { name: "Deepa Nair", job: "Pest control", rating: "4.5", jobs: 17, tone: "#FF6A33" },
];

export const documents = [
  { name: "Society bylaws", meta: "PDF · 2.4 MB · 4 Nov 2026", tone: "#B7A5FF" },
  { name: "AGM minutes, 2026", meta: "PDF · 1.1 MB · 12 Oct 2026", tone: "#CDEB6C" },
  { name: "Audit report, FY 2025-26", meta: "PDF · 3.8 MB · 30 Sep 2026", tone: "#ACCBFF" },
  { name: "Fire safety certificate", meta: "PDF · 640 KB · 18 Aug 2026", tone: "#FFC45C" },
  { name: "Vendor contracts", meta: "ZIP · 8.2 MB · 2 Jul 2026", tone: "#FF6A33" },
];

export const visitors = [
  { name: "Amazon delivery", meta: "B-402 · Delivery · 10:24", status: "Approved" },
  { name: "Ravi (guest)", meta: "A-1103 · Guest · 11:05", status: "Inside" },
  { name: "Plumber – Ramesh", meta: "B-402 · Service · 16:00", status: "Expected" },
];

export const family = [
  { name: "Arjun Sharma", meta: "Spouse · B-402", tone: "#B7A5FF" },
  { name: "Meera Sharma", meta: "Daughter · B-402", tone: "#ACCBFF" },
  { name: "Rahul Mehta", meta: "Tenant · C-105", tone: "#CDEB6C" },
];

export const weekDays = [
  { label: "Sun", date: "13", on: true },
  { label: "Mon", date: "14", on: false },
  { label: "Tue", date: "15", on: false },
  { label: "Wed", date: "16", dot: true },
  { label: "Sat", date: "19", dot: true },
  { label: "Sun", date: "20", dot: true },
];

/* ---------- Amenities ---------- */

export const slotDays = [
  { label: "Tue", date: "15" },
  { label: "Wed", date: "16" },
  { label: "Thu", date: "17" },
  { label: "Fri", date: "18" },
  { label: "Sat", date: "19" },
  { label: "Sun", date: "20" },
];

export const gymSlots = [
  {
    part: "Morning",
    slots: [
      { time: "6 AM", left: 2 },
      { time: "7 AM", left: 0 },
      { time: "8 AM", left: 5 },
    ],
  },
  {
    part: "Evening",
    slots: [
      { time: "6 PM", left: 3 },
      { time: "7 PM", left: 4 },
      { time: "8 PM", left: 9 },
    ],
  },
];

export const poolSlots = [
  {
    part: "Morning",
    slots: [
      { time: "6 AM", left: 8 },
      { time: "7 AM", left: 3 },
      { time: "8 AM", left: 11 },
    ],
  },
  {
    part: "Evening",
    slots: [
      { time: "5 PM", left: 6 },
      { time: "6 PM", left: 2 },
      { time: "7 PM", left: 9 },
    ],
  },
];

export const courtSlots = [
  { time: "5 PM", state: "Booked" },
  { time: "6 PM", state: "Booked" },
  { time: "7 PM", state: "Yours" },
  { time: "8 PM", state: "Free" },
  { time: "9 PM", state: "Free" },
  { time: "10 PM", state: "Closed" },
];

export const activities = [
  { title: "Winter carnival", meta: "Sat 19 · 5 PM · Lawn", tone: "#CDEB6C" },
  { title: "Yoga class", meta: "Sat 19 · 7 AM · Clubhouse", tone: "#B7A5FF" },
  { title: "General meeting", meta: "Sun 20 · 11 AM · Clubhouse", tone: "#ACCBFF" },
  { title: "Sports day", meta: "Sat 26 · 9 AM · Play area", tone: "#FFC45C" },
];

export const playArea = [
  { label: "Toddlers, under 5", time: "4 to 5 PM" },
  { label: "Children 6 to 12", time: "5 to 7 PM" },
  { label: "Open to all children", time: "7 to 8 PM" },
  { label: "Closed for cleaning", time: "Mon, 2 to 4 PM" },
];

/* ---------- Daily help ---------- */

export const dailyStaff = [
  { name: "Sunita Bai", role: "Maid", meta: "7 to 11 AM free", rating: "4.8", flats: 12, tone: "#CDEB6C" },
  { name: "Anita Kale", role: "Cook", meta: "Evenings free", rating: "4.6", flats: 9, tone: "#FFC45C" },
  { name: "Ramesh Yadav", role: "Driver", meta: "Full day", rating: "4.3", flats: 4, tone: "#ACCBFF" },
  { name: "Mangal K.", role: "Cleaner", meta: "Afternoons", rating: "4.7", flats: 7, tone: "#B7A5FF" },
];

export const salaryRecords = [
  { month: "November", meta: "UPI · 1 Dec", amount: "₹3,000" },
  { month: "October", meta: "Cash · 2 Nov", amount: "₹3,000" },
];

export const staffNotices = [
  { title: "Sunita: leave 18 to 19 Dec", meta: "Sent today, 8:10 AM", status: "New" },
  { title: "Ramesh: late by 30 min", meta: "Today, 8:45 AM", status: "New" },
];

/* ---------- Parcels ---------- */

export const parcelHistory = [
  { title: "Amazon · 1 box", meta: "Today 2:14 PM", status: "Waiting" },
  { title: "Courier envelope", meta: "13 Dec", status: "Waiting" },
  { title: "Flipkart · 2 boxes", meta: "10 Dec · by Priya", status: "Collected" },
  { title: "Medicine delivery", meta: "8 Dec · by Arjun", status: "Collected" },
  { title: "Courier envelope", meta: "2 Dec · by Priya", status: "Collected" },
];

export const parcelQueue = [
  { flat: "B-402", courier: "Amazon", meta: "Today 2:14 PM", shelf: "S-07", status: "Waiting" },
  { flat: "B-402", courier: "Envelope", meta: "13 Dec", shelf: "S-02", status: "Over 2 days" },
  { flat: "A-401", courier: "Flipkart", meta: "Today 11:05 AM", shelf: "S-04", status: "Collected" },
  { flat: "C-105", courier: "Food", meta: "Today 1:30 PM", shelf: "Desk", status: "Waiting" },
];

/* ---------- Essentials ---------- */

export const essentialsSubs = [
  { name: "Milk, 1 litre", meta: "Daily · ₹68", paused: false },
  { name: "Water can, 20 L", meta: "Mon, Thu · ₹80", paused: false },
  { name: "Times of India", meta: "Daily · ₹180 a month", paused: false },
  { name: "Vegetable basket", meta: "Paused till 20 Dec", paused: true },
];

export const essentialItems = [
  { name: "Milk", meta: "15 of 15 delivered", amount: "₹1,020" },
  { name: "Water", meta: "4 cans", amount: "₹320" },
  { name: "Newspaper", meta: "Monthly", amount: "₹180" },
  { name: "Grocery", meta: "2 orders, 2 missed", amount: "₹152" },
];

/* ---------- Lost and found ---------- */

export type LostItem = {
  id: string;
  title: string;
  type: "Lost" | "Found";
  place: string;
  when: string;
  detail: string;
  heldAt?: string;
  by?: string;
};

export const lostFoundItems: LostItem[] = [
  {
    id: "lf1",
    title: "Car keys",
    type: "Lost",
    place: "Basement P1",
    when: "Today",
    detail: "Two keys on a brown leather keyring.",
  },
  {
    id: "lf2",
    title: "Blue school bag",
    type: "Found",
    place: "Play area",
    when: "14 Dec",
    detail: "Blue bag with two books and a water bottle.",
    heldAt: "Play area bench · Now with security, Gate 1",
    by: "Neha, B-703",
  },
  {
    id: "lf3",
    title: "Black earphones",
    type: "Found",
    place: "Gym",
    when: "13 Dec",
    detail: "Black wired earphones with a small case.",
    heldAt: "Security office, Gate 1",
  },
  {
    id: "lf4",
    title: "Kids red cycle",
    type: "Lost",
    place: "Tower C",
    when: "11 Dec",
    detail: "Red cycle for a 6-year-old, with training wheels.",
  },
  {
    id: "lf5",
    title: "Document folder",
    type: "Found",
    place: "Lobby A",
    when: "10 Dec",
    detail: "Brown folder with printed papers.",
    heldAt: "Security office, Gate 1",
  },
];

/* ---------- Announcements ---------- */

export const announcements = [
  {
    tag: "Important · Tower B",
    title: "Water supply off tomorrow",
    text: "10 AM to 1 PM for tank cleaning. Store water tonight.",
    by: "Secretary · Today",
    bg: "#FF6A33",
  },
  { tag: "Lift maintenance", title: "Lift maintenance", text: "Tower A · Sun, 11 AM", by: "Secretary · 12 Dec", bg: "#B7A5FF" },
  { tag: "General meeting", title: "General meeting", text: "Owners · 20 Dec, 11 AM", by: "Secretary · 10 Dec", bg: "#ACCBFF" },
  { tag: "Visitor entry rule", title: "Visitor entry rule", text: "Everyone · 1 Dec", by: "Secretary · 1 Dec", bg: "#CDEB6C" },
  { tag: "Maintenance reminder", title: "Maintenance reminder", text: "Pay by the 20th", by: "Treasurer · 1 Dec", bg: "#FFC45C" },
];

export type WorkerProfile = {
  job: string;
  area: string;
  recommend: number;
  verified: boolean;
  years: number;
  languages: string;
  hours: string;
  quotes: { text: string; by: string }[];
};

export const workerProfiles: Record<string, WorkerProfile> = {
  "Ramesh Yadav": {
    job: "Plumber",
    area: "Baner",
    recommend: 24,
    verified: true,
    years: 8,
    languages: "Marathi, Hindi",
    hours: "Mon to Sat, 9 AM to 6 PM",
    quotes: [
      { text: "Fixed our leak the same day.", by: "B-201" },
      { text: "Fair price and on time.", by: "A-804" },
    ],
  },
  "Suresh Pawar": {
    job: "Electrician",
    area: "Baner",
    recommend: 18,
    verified: true,
    years: 6,
    languages: "Hindi, English",
    hours: "Mon to Sat, 10 AM to 7 PM",
    quotes: [{ text: "Changed the whole board safely.", by: "C-302" }],
  },
  "Lata Kamble": {
    job: "Cook",
    area: "Baner, Aundh",
    recommend: 11,
    verified: false,
    years: 5,
    languages: "Marathi, Hindi",
    hours: "Mon to Sat, 8 AM to 8 PM",
    quotes: [{ text: "Simple food, always on time.", by: "A-110" }],
  },
  "Imran Khan": {
    job: "Carpenter",
    area: "Baner",
    recommend: 14,
    verified: true,
    years: 10,
    languages: "Hindi, Urdu",
    hours: "Mon to Sat, 9 AM to 6 PM",
    quotes: [{ text: "Good finish on the wardrobe.", by: "B-105" }],
  },
  "Deepa Nair": {
    job: "Cleaner",
    area: "Aundh",
    recommend: 9,
    verified: true,
    years: 4,
    languages: "Malayalam, Hindi",
    hours: "Mon to Fri, 9 AM to 5 PM",
    quotes: [{ text: "Careful and quick.", by: "C-801" }],
  },
};

export const workerFilters = ["All", "Plumber", "Electrician", "Cleaner", "Cook", "Driver"];

/* ---------- Admin app ---------- */

export const adminComplaints = [
  { id: "CMP-1042", title: "Kitchen sink leak", place: "B-402 · Priya Sharma", date: "11 Dec", priority: "High", status: "In progress", assigned: "Suresh", note: "Washer to be replaced." },
  { id: "CMP-1038", title: "Corridor light", place: "Tower A · Floor 4", date: "9 Dec", priority: "High", status: "Under review", assigned: "Unassigned", note: "" },
  { id: "CMP-1041", title: "Gate camera offline", place: "Gate 1", date: "10 Dec", priority: "High", status: "Assigned", assigned: "Suresh", note: "" },
  { id: "CMP-1033", title: "Garbage not collected", place: "Tower C", date: "8 Dec", priority: "Medium", status: "Reopened", assigned: "Suresh", note: "" },
  { id: "CMP-1020", title: "Water pressure low", place: "A-204", date: "5 Dec", priority: "Low", status: "On hold", assigned: "Suresh", note: "" },
];

export const adminResidents = [
  { name: "Sana Das", initials: "SD", meta: "A-402 · Tenant", phone: "98••• ••778", status: "Review", tone: "#FFC45C" },
  { name: "Priya Sharma", initials: "PS", meta: "B-402 · Owner", phone: "98••• ••210", status: "Active", tone: "#CDEB6C" },
  { name: "Rahul Verma", initials: "RV", meta: "C-105 · Tenant", phone: "99••• ••041", status: "Active", tone: "#ACCBFF" },
  { name: "Dev Mehta", initials: "DM", meta: "A-402 · Family", phone: "91••• ••305", status: "Invited", tone: "#B7A5FF" },
  { name: "Kiran Nair", initials: "KN", meta: "C-301 · Owner", phone: "93••• ••662", status: "Active", tone: "#FF6A33" },
];

export const adminTowers = [
  { name: "Tower A", detail: "10 floors · 80 flats", occupied: "91% occupied" },
  { name: "Tower B", detail: "10 floors · 80 flats", occupied: "88% occupied" },
  { name: "Tower C", detail: "10 floors · 80 flats", occupied: "84% occupied" },
];

export const adminFlats = [
  { id: "401", state: "Self" },
  { id: "402", state: "Rented" },
  { id: "403", state: "Vacant" },
  { id: "404", state: "Self" },
];

export const adminInvoices = [
  { flat: "B-402", amount: "₹4,250", id: "INV-12-042", due: "Due 20 Dec", status: "Unpaid" },
  { flat: "B-403", amount: "₹4,250", id: "INV-12-043", due: "Due 20 Dec", status: "Paid" },
  { flat: "A-204", amount: "₹4,350", id: "INV-11-017", due: "Late fee added", status: "Overdue" },
  { flat: "C-105", amount: "₹3,200", id: "INV-12-105", due: "Due 20 Dec", status: "Pending" },
];

export const adminPayments = [
  { id: "TXN-88213", amount: "₹4,250", meta: "B-403 · Webhook verified", status: "Posted" },
  { id: "TXN-88214", amount: "₹3,200", meta: "C-105 · Pending at gateway", status: "Pending" },
  { id: "TXN-88215", amount: "₹4,350", meta: "A-204 · Failed", status: "Failed" },
  { id: "TXN-88101", amount: "₹500", meta: "B-201 · Refund processed", status: "Refund" },
];

export const adminRoles = [
  { role: "Admin", perms: ["view", "manage", "invoice", "reconcile", "announce", "residents"] },
  { role: "Secretary", perms: ["view", "manage", "announce", "residents"] },
  { role: "Treasurer", perms: ["view", "invoice", "reconcile", "finance"] },
  { role: "Cultural", perms: ["announce", "events"] },
];

export const permissionList = [
  { key: "view", label: "View complaints", code: "complaint.view" },
  { key: "manage", label: "Manage complaints", code: "complaint.manage" },
  { key: "invoice", label: "Create invoices", code: "invoice.create" },
  { key: "reconcile", label: "Reconcile payments", code: "payment.reconcile" },
  { key: "announce", label: "Publish announcements", code: "announcement.create" },
  { key: "events", label: "Manage events", code: "event.manage" },
  { key: "finance", label: "View financial reports", code: "report.finance.view" },
  { key: "residents", label: "Manage residents", code: "resident.manage" },
];

export const adminCommittee = [
  { role: "President", name: "Vikram Rao", flat: "A-901" },
  { role: "Secretary", name: "Neha Kulkarni", flat: "B-703" },
  { role: "Treasurer", name: "Arvind Iyer", flat: "A-401" },
  { role: "Maintenance Sec.", name: "Farid Khan", flat: "A-403" },
  { role: "Cultural Sec.", name: "Meena Joshi", flat: "C-502" },
  { role: "Security Manager", name: "Vacant", flat: "Assign" },
  { role: "Garden lead (custom)", name: "Kiran Nair", flat: "C-301" },
];

export const adminReports = {
  outstanding: "₹3.3L",
  resolution: "2.4 days",
  resolved: "214",
  registrations: "386",
  collection: [
    { month: "Jul", value: 88 },
    { month: "Aug", value: 91 },
    { month: "Sep", value: 86 },
    { month: "Oct", value: 93 },
    { month: "Nov", value: 90 },
    { month: "Dec", value: 68 },
  ],
  byCategory: [
    { label: "Plumbing", count: 6 },
    { label: "Electrical", count: 4 },
    { label: "Lift", count: 3 },
    { label: "Security", count: 2 },
    { label: "Other", count: 2 },
  ],
};

export const adminDocuments = [
  { name: "Apartment rules", meta: "v3 · 1 Oct", access: "All", tone: "#B7A5FF" },
  { name: "November minutes", meta: "v1 · 30 Nov", access: "All", tone: "#CDEB6C" },
  { name: "Lift AMC contract", meta: "v2 · 14 Aug", access: "Committee", tone: "#ACCBFF" },
  { name: "Audit 2025-26", meta: "v1 · 10 Jun", access: "Treasurer", tone: "#FFC45C" },
];

export const adminWorkers = [
  { initials: "SP", name: "Suresh Patil", meta: "Plumber · all communities", status: "Consent", tone: "#CDEB6C" },
  { initials: "AK", name: "Anita Kale", meta: "Cook · this apartment", status: "Consent", tone: "#ACCBFF" },
  { initials: "RY", name: "Ramesh Yadav", meta: "Driver · 1 report", status: "Review", tone: "#FFC45C" },
  { initials: "LP", name: "Lata Pawar", meta: "Housekeeping", status: "Waiting", tone: "#B7A5FF" },
];

export const adminBookings = [
  { title: "Guest room · B-703", meta: "26 to 28 Dec · 2 guests · ₹2,100 paid", action: "Approve" },
  { title: "Court 1 · 7 PM", meta: "B-402 · Priya", action: "" },
  { title: "Gym · 7 AM", meta: "Full (12 of 12)", action: "" },
  { title: "Pool · 6 AM", meta: "8 of 20", action: "" },
];

export const adminStaff = [
  { initials: "SB", name: "Sunita Bai", meta: "Maid · In 7:42 AM · 12 flats", rating: "4.8", tone: "#CDEB6C" },
  { initials: "RY", name: "Ramesh Yadav", meta: "Driver · Late · 4 flats", rating: "4.3", tone: "#FFC45C" },
  { initials: "LP", name: "Lata Pawar", meta: "Cleaner · ID check pending", rating: "ID", tone: "#B7A5FF" },
];

export const adminLostFound = [
  { title: "Blue school bag", meta: "Found · claim to verify", status: "Verify" },
  { title: "Car keys", meta: "Lost · B-402", status: "Hide" },
  { title: "Black earphones", meta: "Found · at office", status: "Open" },
  { title: "Document folder", meta: "Returned 11 Dec", status: "Done" },
];

export const adminVendors = [
  { name: "Gokul Dairy", meta: "Milk · 180 flats · 14 paused" },
  { name: "AquaPure Water", meta: "Water · 92 flats · 11 paused" },
  { name: "City News Agency", meta: "Newspaper · 76 flats · 7 paused" },
  { name: "Baner Fresh Mart", meta: "Grocery · 64 flats · 2 missed" },
];

export const adminEventsList = [
  { title: "Winter carnival", date: "19 Dec", meta: "62 of 100 registered", status: "Open" },
  { title: "Sports day", date: "27 Dec", meta: "40 of 60 registered", status: "Open" },
  { title: "New Year dinner", date: "31 Dec", meta: "80 of 80 · waitlist 6", status: "Full" },
];

/* ---------- Super admin app ---------- */

export const superApartments = [
  { name: "Green Meadows", meta: "Pune · 240 flats", status: "Active" },
  { name: "Lakeview Heights", meta: "Bengaluru · 420 flats", status: "Onboarding" },
  { name: "Sunrise Enclave", meta: "Pune · 96 flats", status: "Trial" },
  { name: "Palm Court", meta: "Hyderabad · 180 flats", status: "Onboarding" },
  { name: "Orchid Towers", meta: "Mumbai · 310 flats", status: "Due" },
];

export const superAdmins = [
  { initials: "NK", name: "Neha Kulkarni", meta: "Green Meadows · today", status: "Active", tone: "#CDEB6C" },
  { initials: "JT", name: "Joseph Thomas", meta: "Lakeview · yesterday", status: "Active", tone: "#ACCBFF" },
  { initials: "HG", name: "Harish Gupta", meta: "Palm Court · never", status: "Invited", tone: "#FFC45C" },
];

export const superUsers = [
  { name: "P. S.", meta: "2 apartments · 98••• ••210", status: "Active" },
  { name: "R. V.", meta: "1 apartment · 99••• ••041", status: "Active" },
  { name: "M. K.", meta: "1 apartment · Locked after OTP tries", status: "Locked" },
];

export const superPlans = [
  { name: "Trial", meta: "30 days · 1 admin", price: "Free" },
  { name: "Standard", meta: "Billing, complaints, announcements", price: "₹12 / flat" },
  { name: "Plus", meta: "Adds events, directory, documents", price: "₹20 / flat" },
];

export const superSubscriptions = [
  { name: "Green Meadows", meta: "Plus · renews 1 Apr 2027", status: "Active" },
  { name: "Sunrise Enclave", meta: "Trial · ends 6 Jan 2027", status: "Trial" },
  { name: "Orchid Towers", meta: "Standard · due 5 Dec", status: "Due" },
];

export const superTickets = [
  { id: "SUP-311", title: "Bill unpaid after debit", meta: "Green Meadows · 2h", tag: "High" },
  { id: "SUP-309", title: "Flat import failed", meta: "Lakeview · 1 day", tag: "Medium" },
  { id: "SUP-305", title: "OTP not received", meta: "Resident · 2 days", tag: "Medium" },
];

export const superWorkers = [
  { name: "Ramesh Yadav", meta: "Wrong phone number", action: "Fix" },
  { name: "Gopal S.", meta: "Withdrew consent", action: "Remove" },
  { name: "Kavita R.", meta: "Disputed recommendation", action: "Review" },
];

export const superAudit = [
  { action: "support.access.granted", time: "10:41", meta: "Support agent · Green Meadows, 30 min" },
  { action: "role.permission.changed", time: "09:12", meta: "Neha Kulkarni · Treasurer: invoice.create" },
  { action: "payment.webhook.duplicate", time: "Yesterday", meta: "System · Ignored, Lakeview" },
  { action: "subscription.changed", time: "Yesterday", meta: "Super Admin · Trial to Standard" },
];

export const superCollection = [
  { month: "Aug", value: 6900 },
  { month: "Sep", value: 8100 },
  { month: "Oct", value: 9450 },
  { month: "Nov", value: 10600 },
  { month: "Dec", value: 11240 },
];
