export type ComplaintStatus =
  | "Submitted"
  | "Under review"
  | "Assigned"
  | "In progress"
  | "On hold"
  | "Resolved"
  | "Closed"
  | "Reopened";

export const statusTone: Record<ComplaintStatus, string> = {
  Submitted: "pill--sky",
  "Under review": "pill--lavender",
  Assigned: "pill--sun",
  "In progress": "pill--orange",
  "On hold": "pill--soft",
  Resolved: "pill--lime",
  Closed: "pill--soft",
  Reopened: "pill--orange",
};

export const resident = {
  name: "Priya Sharma",
  flat: "B-402",
  apartment: "Green Meadows",
  city: "Pune",
  phone: "+91 98765 43210",
  email: "priya@example.com",
  role: "Owner, self-occupied",
  floor: "Floor 4 · 2 BHK · 1,180 sq ft",
};

export const dueBill = {
  amount: "₹4,250",
  month: "December maintenance",
  due: "Due in 7 days",
  paid: 0,
};

export const notifications = [
  {
    title: "Complaint update",
    text: "CMP-1042 is in progress",
    time: "10:12",
    group: "Today",
    icon: "wrench" as const,
    tone: "tile--lavender",
  },
  {
    title: "Announcement",
    text: "Water off tomorrow",
    time: "9:00",
    group: "Today",
    icon: "megaphone" as const,
    tone: "tile--orange",
  },
  {
    title: "Bill generated",
    text: "December, ₹4,250",
    time: "8:00",
    group: "Today",
    icon: "receipt" as const,
    tone: "tile--lime",
  },
  {
    title: "Payment successful",
    text: "Receipt is ready",
    time: "12 Nov",
    group: "Earlier",
    icon: "check" as const,
    tone: "tile--sky",
  },
  {
    title: "Event reminder",
    text: "Meeting at 6 PM",
    time: "8 Nov",
    group: "Earlier",
    icon: "calendar" as const,
    tone: "tile--sun",
  },
];

export const complaints = [
  {
    id: "CMP-1042",
    title: "Kitchen sink leak",
    flat: "B-402",
    category: "Plumbing",
    status: "In progress" as ComplaintStatus,
    assigned: "Ramesh (Plumber)",
    raised: "18 Dec",
    note: "Plumber today, 4 PM",
  },
  {
    id: "CMP-1041",
    title: "Lift stops on 3rd floor",
    flat: "A-703",
    category: "Lift",
    status: "Assigned" as ComplaintStatus,
    assigned: "Otis service",
    raised: "18 Dec",
    note: "Visit booked for 19 Dec",
  },
  {
    id: "CMP-1039",
    title: "Corridor light not working",
    flat: "C-105",
    category: "Electrical",
    status: "Under review" as ComplaintStatus,
    assigned: "Not assigned",
    raised: "17 Dec",
    note: "Waiting for committee review",
  },
  {
    id: "CMP-1036",
    title: "Stray dogs near gate 2",
    flat: "B-1101",
    category: "Security",
    status: "On hold" as ComplaintStatus,
    assigned: "Security desk",
    raised: "15 Dec",
    note: "Waiting for animal care team",
  },
  {
    id: "CMP-1031",
    title: "Parking slot blocked",
    flat: "A-210",
    category: "Parking",
    status: "Resolved" as ComplaintStatus,
    assigned: "Security desk",
    raised: "12 Dec",
    note: "Resolved on 13 Dec",
  },
  {
    id: "CMP-1028",
    title: "Water seepage in bedroom",
    flat: "C-402",
    category: "Plumbing",
    status: "Reopened" as ComplaintStatus,
    assigned: "Ramesh (Plumber)",
    raised: "9 Dec",
    note: "Resident reopened on 14 Dec",
  },
];

export const residents = [
  { name: "Priya Sharma", flat: "B-402", tower: "B", role: "Owner", phone: "98765 43210", status: "Active" },
  { name: "Arjun Sharma", flat: "B-402", tower: "B", role: "Family", phone: "98765 43211", status: "Active" },
  { name: "Rahul Mehta", flat: "C-105", tower: "C", role: "Tenant", phone: "98111 22334", status: "Active" },
  { name: "Meera Iyer", flat: "A-1103", tower: "A", role: "Owner", phone: "99001 55667", status: "Active" },
  { name: "Sanjay Kulkarni", flat: "A-703", tower: "A", role: "Owner", phone: "98220 77889", status: "Active" },
  { name: "Fatima Shaikh", flat: "B-1101", tower: "B", role: "Owner", phone: "97654 12345", status: "Active" },
  { name: "Neha Verma", flat: "C-402", tower: "C", role: "Tenant", phone: "96543 98765", status: "Pending" },
  { name: "Karan Patel", flat: "A-210", tower: "A", role: "Owner", phone: "99887 66554", status: "Active" },
];

export const bills = [
  { flat: "B-402", resident: "Priya Sharma", month: "December", amount: "₹4,250", status: "Due", paidOn: "—" },
  { flat: "A-1103", resident: "Meera Iyer", month: "December", amount: "₹4,250", status: "Paid", paidOn: "5 Dec" },
  { flat: "C-105", resident: "Rahul Mehta", month: "December", amount: "₹3,100", status: "Paid", paidOn: "6 Dec" },
  { flat: "A-703", resident: "Sanjay Kulkarni", month: "December", amount: "₹4,250", status: "Due", paidOn: "—" },
  { flat: "B-1101", resident: "Fatima Shaikh", month: "December", amount: "₹4,250", status: "Overdue", paidOn: "—" },
  { flat: "A-210", resident: "Karan Patel", month: "December", amount: "₹3,100", status: "Paid", paidOn: "8 Dec" },
];

export const events = [
  { title: "Winter carnival", date: "19 Dec", time: "5:00 PM", place: "Lawn", going: 84, tone: "highlight--lime" },
  { title: "Committee meeting", date: "21 Dec", time: "6:00 PM", place: "Clubhouse", going: 12, tone: "highlight--lav" },
  { title: "Clean-up drive", date: "28 Dec", time: "8:00 AM", place: "Tower B lobby", going: 31, tone: "highlight--sky" },
  { title: "New year potluck", date: "31 Dec", time: "7:30 PM", place: "Rooftop", going: 120, tone: "highlight--sun" },
];

export const workers = [
  { name: "Ramesh Yadav", job: "Plumber", phone: "98765 11111", rating: "4.8", jobs: 46, tone: "tile--lavender" },
  { name: "Suresh Pawar", job: "Electrician", phone: "98765 22222", rating: "4.7", jobs: 38, tone: "tile--sun" },
  { name: "Lata Kamble", job: "House help", phone: "98765 33333", rating: "4.9", jobs: 71, tone: "tile--lime" },
  { name: "Imran Khan", job: "Carpenter", phone: "98765 44444", rating: "4.6", jobs: 23, tone: "tile--sky" },
  { name: "Deepa Nair", job: "Pest control", phone: "98765 55555", rating: "4.5", jobs: 17, tone: "tile--orange" },
];

export const documents = [
  { name: "Society bylaws", type: "PDF · 2.4 MB", updated: "4 Nov 2026", tone: "tile--lavender" },
  { name: "AGM minutes, 2026", type: "PDF · 1.1 MB", updated: "12 Oct 2026", tone: "tile--lime" },
  { name: "Audit report, FY 2025-26", type: "PDF · 3.8 MB", updated: "30 Sep 2026", tone: "tile--sky" },
  { name: "Fire safety certificate", type: "PDF · 640 KB", updated: "18 Aug 2026", tone: "tile--sun" },
  { name: "Vendor contracts", type: "ZIP · 8.2 MB", updated: "2 Jul 2026", tone: "tile--orange" },
];

export const visitors = [
  { name: "Amazon delivery", flat: "B-402", type: "Delivery", in: "10:24", out: "10:31", status: "Approved" },
  { name: "Ravi (guest)", flat: "A-1103", type: "Guest", in: "11:05", out: "—", status: "Inside" },
  { name: "Plumber – Ramesh", flat: "B-402", type: "Service", in: "16:00", out: "—", status: "Expected" },
  { name: "Swiggy", flat: "C-105", type: "Delivery", in: "13:40", out: "13:45", status: "Approved" },
];

export const payments = [
  { id: "PAY-2201", month: "November 2026", amount: "₹4,250", method: "UPI", date: "4 Nov", status: "Paid" },
  { id: "PAY-2108", month: "October 2026", amount: "₹4,250", method: "Razorpay", date: "6 Oct", status: "Paid" },
  { id: "PAY-2012", month: "September 2026", amount: "₹4,100", method: "UPI", date: "3 Sep", status: "Paid" },
  { id: "PAY-1988", month: "August 2026", amount: "₹4,100", method: "Net banking", date: "7 Aug", status: "Paid" },
];

export const audit = [
  { action: "Bill published", who: "Asha Rao (Admin)", at: "Today, 09:12", detail: "December bills for 120 flats" },
  { action: "Resident approved", who: "Asha Rao (Admin)", at: "Today, 08:40", detail: "Neha Verma · C-402" },
  { action: "Complaint assigned", who: "Vikram Joshi (Admin)", at: "Yesterday, 18:05", detail: "CMP-1042 to Ramesh" },
  { action: "Announcement sent", who: "Asha Rao (Admin)", at: "Yesterday, 09:00", detail: "Water off tomorrow" },
  { action: "Role changed", who: "Asha Rao (Admin)", at: "16 Dec, 15:22", detail: "Vikram Joshi is now Treasurer" },
  { action: "Invite created", who: "Asha Rao (Admin)", at: "15 Dec, 11:10", detail: "Invite for C-402" },
];

export const towers = [
  { name: "Tower A", flats: 40, occupied: 37, due: 5, tone: "tile--lavender" },
  { name: "Tower B", flats: 40, occupied: 39, due: 3, tone: "tile--lime" },
  { name: "Tower C", flats: 40, occupied: 34, due: 7, tone: "tile--sky" },
];

export const roles = [
  { name: "President", people: "Asha Rao", can: "All pages, billing, roles", tone: "pill--orange" },
  { name: "Secretary", people: "Vikram Joshi", can: "Residents, complaints, notices", tone: "pill--lavender" },
  { name: "Treasurer", people: "Meera Iyer", can: "Bills, payments, reports", tone: "pill--lime" },
  { name: "Committee member", people: "Sanjay Kulkarni, Fatima Shaikh", can: "Complaints, events", tone: "pill--sky" },
  { name: "Security desk", people: "Gate 1, Gate 2", can: "Visitors only", tone: "pill--soft" },
];

export const weeklyCollection = [
  { day: "Mon", value: 62 },
  { day: "Tue", value: 74 },
  { day: "Wed", value: 58 },
  { day: "Thu", value: 81 },
  { day: "Fri", value: 90 },
  { day: "Sat", value: 68 },
  { day: "Sun", value: 42 },
];
