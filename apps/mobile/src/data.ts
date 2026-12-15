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
