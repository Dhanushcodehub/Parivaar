import { randomBytes, scryptSync } from "node:crypto";

import { PrismaClient } from "@prisma/client";

// Same local default as the API. Production sets DATABASE_URL.
process.env.DATABASE_URL ??= "postgresql://parivaar:parivaar@127.0.0.1:5432/parivaar";

const prisma = new PrismaClient();

const APARTMENTS = [
  {
    name: "Green Valley Residency",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500081",
    addressLine1: "Green Valley Residency, Gachibowli",
    inviteCode: "GREENVALLEY",
    status: "active",
    plan: "Plus",
    planRenewsAt: new Date("2027-04-01T00:00:00Z"),
    contactPhone: "9876543210",
    contactEmail: "office@greenvalley.in",
  },
  { name: "Palm Grove Apartments", city: "Bengaluru", state: "Karnataka", pincode: "560066", inviteCode: "PALMGROVE", status: "onboarding", plan: "Standard" },
  { name: "Sunrise Heights", city: "Pune", state: "Maharashtra", pincode: "411045", inviteCode: "SUNRISE", status: "trial", plan: "Trial", planRenewsAt: new Date("2027-01-06T00:00:00Z") },
  { name: "Lake View Enclave", city: "Chennai", state: "Tamil Nadu", pincode: "600096", inviteCode: "LAKEVIEW", status: "due", plan: "Standard" },
];

const DEFAULT_AMENITIES = [
  { kind: "gym", name: "Gym", meta: "Open 5 AM to 10 PM", capacity: 12, pricePaise: 0, openTime: "5 AM", closeTime: "10 PM" },
  { kind: "pool", name: "Swimming pool", meta: "Open 6 to 10 AM", capacity: 20, pricePaise: 0, openTime: "6 AM", closeTime: "10 AM" },
  { kind: "court", name: "Courts", meta: "Badminton, tennis", capacity: 4, pricePaise: 0, openTime: "5 PM", closeTime: "10 PM" },
  { kind: "guestRoom", name: "Guest room", meta: "₹800 a night", capacity: 1, pricePaise: 80000, openTime: "", closeTime: "" },
];

const DEFAULT_ROLES = [
  { name: "Admin", isDefault: true, permissions: ["complaint.view", "complaint.manage", "invoice.create", "payment.reconcile", "announcement.create", "event.manage", "report.finance.view", "resident.manage", "role.manage", "document.manage", "worker.manage"] },
  { name: "Secretary", isDefault: true, permissions: ["complaint.view", "complaint.manage", "announcement.create", "resident.manage"] },
  { name: "Treasurer", isDefault: true, permissions: ["complaint.view", "invoice.create", "payment.reconcile", "report.finance.view"] },
  { name: "Cultural", isDefault: true, permissions: ["announcement.create", "event.manage"] },
];

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function daysAgo(days: number, hour = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

function daysAhead(days: number, hour = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function main(): Promise<void> {
  const apartments = [];
  for (const apartment of APARTMENTS) {
    apartments.push(
      await prisma.apartment.upsert({
        where: { inviteCode: apartment.inviteCode },
        update: { name: apartment.name, city: apartment.city },
        create: apartment,
      }),
    );
  }

  for (const apt of apartments) {
    await prisma.amenity.createMany({
      data: DEFAULT_AMENITIES.map((item) => ({ ...item, apartmentId: apt.id })),
      skipDuplicates: true,
    });
    await prisma.role.createMany({
      data: DEFAULT_ROLES.map((role) => ({ ...role, apartmentId: apt.id })),
      skipDuplicates: true,
    });
  }

  const apt = apartments[0] as (typeof apartments)[number];

  /* --------------------------------- towers --------------------------------- */

  const towerNames: { name: string; floors: number }[] = [
    { name: "Tower A", floors: 10 },
    { name: "Tower B", floors: 10 },
    { name: "Tower C", floors: 10 },
  ];
  const towers: Record<string, { id: string }> = {};
  for (const tower of towerNames) {
    towers[tower.name] = await prisma.tower.upsert({
      where: { apartmentId_name: { apartmentId: apt.id, name: tower.name } },
      update: { floors: tower.floors },
      create: { apartmentId: apt.id, name: tower.name, floors: tower.floors },
    });
  }

  const flatRows: { number: string; tower: string; floor: number; type: string; areaSqft: number; status: string }[] = [
    { number: "A-401", tower: "Tower A", floor: 4, type: "2 BHK", areaSqft: 1180, status: "self" },
    { number: "A-402", tower: "Tower A", floor: 4, type: "2 BHK", areaSqft: 1180, status: "rented" },
    { number: "A-403", tower: "Tower A", floor: 4, type: "2 BHK", areaSqft: 1180, status: "self" },
    { number: "A-404", tower: "Tower A", floor: 4, type: "2 BHK", areaSqft: 1180, status: "vacant" },
    { number: "A-204", tower: "Tower A", floor: 2, type: "2 BHK", areaSqft: 1150, status: "self" },
    { number: "A-901", tower: "Tower A", floor: 9, type: "3 BHK", areaSqft: 1620, status: "self" },
    { number: "B-402", tower: "Tower B", floor: 4, type: "2 BHK", areaSqft: 1180, status: "self" },
    { number: "B-403", tower: "Tower B", floor: 4, type: "2 BHK", areaSqft: 1180, status: "rented" },
    { number: "B-703", tower: "Tower B", floor: 7, type: "2 BHK", areaSqft: 1180, status: "self" },
    { number: "C-105", tower: "Tower C", floor: 1, type: "1 BHK", areaSqft: 760, status: "rented" },
    { number: "C-301", tower: "Tower C", floor: 3, type: "2 BHK", areaSqft: 1100, status: "self" },
    { number: "C-502", tower: "Tower C", floor: 5, type: "2 BHK", areaSqft: 1100, status: "self" },
  ];
  const flats: Record<string, { id: string }> = {};
  for (const row of flatRows) {
    flats[row.number] = await prisma.flat.upsert({
      where: { apartmentId_number: { apartmentId: apt.id, number: row.number } },
      update: {},
      create: {
        apartmentId: apt.id,
        towerId: towers[row.tower]?.id ?? null,
        number: row.number,
        floor: row.floor,
        type: row.type,
        areaSqft: row.areaSqft,
        status: row.status,
      },
    });
  }

  /* ---------------------------------- users --------------------------------- */

  const admin = await prisma.user.upsert({
    where: { email: "asha@gmail.com" },
    update: {},
    create: {
      name: "Asha Rao",
      email: "asha@gmail.com",
      username: "asha",
      phone: "9876543210",
      whatsapp: "9876543210",
      passwordHash: hashPassword("parivaar123"),
      role: "admin",
      status: "active",
      apartmentId: apt.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "super@parivaar.app" },
    update: {},
    create: {
      name: "Neha Kulkarni",
      email: "super@parivaar.app",
      username: "superadmin",
      phone: "9876500011",
      whatsapp: "9876500011",
      passwordHash: hashPassword("parivaar123"),
      role: "super_admin",
      status: "active",
      apartmentId: apt.id,
    },
  });

  const priya = await prisma.user.upsert({
    where: { email: "priya@parivaar.app" },
    update: { flatId: flats["B-402"]?.id ?? null },
    create: {
      name: "Priya Sharma",
      email: "priya@parivaar.app",
      username: "priya",
      phone: "9876543210",
      whatsapp: "9876543210",
      passwordHash: hashPassword("parivaar123"),
      role: "resident",
      status: "active",
      apartmentId: apt.id,
      flatId: flats["B-402"]?.id ?? null,
    },
  });

  // Keep any existing Supabase-linked dhanush row untouched.
  await prisma.user.upsert({
    where: { email: "dhanush@parivaar.app" },
    update: {},
    create: {
      name: "Dhanush",
      email: "dhanush@parivaar.app",
      username: "dhanush",
      phone: "9999999999",
      whatsapp: "9999999999",
      passwordHash: hashPassword("12345678"),
      role: "resident",
      status: "active",
      apartmentId: apt.id,
      flatId: flats["B-402"]?.id ?? null,
    },
  });

  const otherUsers: { name: string; email: string; username: string; phone: string; role: string; status: string; flat?: string }[] = [
    { name: "Sana Das", email: "sana@parivaar.app", username: "sana", phone: "9811111778", role: "resident", status: "pending", flat: "A-402" },
    { name: "Rahul Verma", email: "rahul@parivaar.app", username: "rahul", phone: "9922222041", role: "resident", status: "active", flat: "C-105" },
    { name: "Dev Mehta", email: "dev@parivaar.app", username: "dev", phone: "9133330305", role: "resident", status: "invited", flat: "A-402" },
    { name: "Kiran Nair", email: "kiran@parivaar.app", username: "kiran", phone: "9344444662", role: "resident", status: "active", flat: "C-301" },
  ];
  for (const person of otherUsers) {
    await prisma.user.upsert({
      where: { email: person.email },
      update: {},
      create: {
        name: person.name,
        email: person.email,
        username: person.username,
        phone: person.phone,
        whatsapp: person.phone,
        passwordHash: hashPassword("parivaar123"),
        role: person.role,
        status: person.status,
        apartmentId: apt.id,
        flatId: person.flat ? (flats[person.flat]?.id ?? null) : null,
      },
    });
  }

  /* -------------------------------- complaints ------------------------------ */

  if ((await prisma.complaint.count({ where: { apartmentId: apt.id } })) === 0) {
    const rows: {
      code: string;
      title: string;
      category: string;
      status: string;
      priority: string;
      assignedTo: string;
      note: string;
      description: string;
      age: number;
      steps: { status: string; note: string; byName: string; age: number }[];
    }[] = [
      {
        code: "CMP-1042",
        title: "Kitchen sink leak",
        category: "Plumbing",
        status: "In progress",
        priority: "High",
        assignedTo: "Ramesh (Plumber)",
        note: "Plumber today, 4 PM",
        description: "The sink pipe under the kitchen counter leaks when the tap runs. Water collects in the cabinet below.",
        age: 2,
        steps: [
          { status: "Submitted", note: "You raised the complaint", byName: "Priya Sharma", age: 2 },
          { status: "Under review", note: "Committee is checking", byName: "Asha Rao", age: 2 },
          { status: "Assigned", note: "Assigned to Ramesh (Plumber)", byName: "Asha Rao", age: 1 },
          { status: "In progress", note: "Plumber today, 4 PM", byName: "Asha Rao", age: 1 },
        ],
      },
      {
        code: "CMP-1039",
        title: "Corridor light not working",
        category: "Electrical",
        status: "Under review",
        priority: "Medium",
        assignedTo: "Not assigned",
        note: "Waiting for committee review",
        description: "The corridor light on the 4th floor of Tower B is not working since Monday.",
        age: 4,
        steps: [
          { status: "Submitted", note: "Complaint received", byName: "Priya Sharma", age: 4 },
          { status: "Under review", note: "Waiting for committee review", byName: "Asha Rao", age: 3 },
        ],
      },
      {
        code: "CMP-1028",
        title: "Water seepage in bedroom",
        category: "Plumbing",
        status: "Reopened",
        priority: "High",
        assignedTo: "Ramesh (Plumber)",
        note: "Reopened after rain",
        description: "Water seeps through the bedroom wall after rain.",
        age: 8,
        steps: [
          { status: "Submitted", note: "Complaint received", byName: "Priya Sharma", age: 8 },
          { status: "Resolved", note: "Sealant applied", byName: "Asha Rao", age: 4 },
          { status: "Reopened", note: "Problem came back", byName: "Priya Sharma", age: 2 },
        ],
      },
      {
        code: "CMP-1031",
        title: "Parking slot blocked",
        category: "Parking",
        status: "Resolved",
        priority: "Low",
        assignedTo: "Security desk",
        note: "Resolved on request",
        description: "A visitor car is parked in my slot.",
        age: 5,
        steps: [
          { status: "Submitted", note: "Complaint received", byName: "Priya Sharma", age: 5 },
          { status: "Resolved", note: "Car moved by security", byName: "Asha Rao", age: 4 },
        ],
      },
    ];
    for (const row of rows) {
      await prisma.complaint.create({
        data: {
          code: row.code,
          apartmentId: apt.id,
          raisedById: priya.id,
          flatId: flats["B-402"]?.id ?? null,
          flatLabel: "B-402",
          category: row.category,
          title: row.title,
          description: row.description,
          status: row.status,
          priority: row.priority,
          assignedTo: row.assignedTo,
          note: row.note,
          createdAt: daysAgo(row.age),
          resolvedAt: row.status === "Resolved" ? daysAgo(row.age - 2) : null,
          timeline: {
            create: row.steps.map((step) => ({
              status: step.status,
              note: step.note,
              byName: step.byName,
              createdAt: daysAgo(step.age, 12),
            })),
          },
        },
      });
    }
  }

  /* --------------------------------- billing -------------------------------- */

  if ((await prisma.invoice.count({ where: { apartmentId: apt.id } })) === 0) {
    const items = [
      { label: "Maintenance charges", amountPaise: 290000 },
      { label: "Sinking fund", amountPaise: 60000 },
      { label: "Water charges", amountPaise: 45000 },
      { label: "Clubhouse and common area", amountPaise: 30000 },
    ];
    const invoiceRows: { code: string; flat: string; period: string; total: number; paid: number; status: string; dueIn: number; dueLabel: string; age: number }[] = [
      { code: "INV-12-042", flat: "B-402", period: "December 2026", total: 425000, paid: 0, status: "Unpaid", dueIn: 4, dueLabel: "Due in 7 days", age: 5 },
      { code: "INV-12-043", flat: "B-403", period: "December 2026", total: 425000, paid: 425000, status: "Paid", dueIn: 4, dueLabel: "Paid", age: 5 },
      { code: "INV-11-017", flat: "A-204", period: "November 2026", total: 435000, paid: 0, status: "Overdue", dueIn: -6, dueLabel: "Late fee added", age: 35 },
      { code: "INV-12-105", flat: "C-105", period: "December 2026", total: 320000, paid: 0, status: "Pending", dueIn: 4, dueLabel: "Due 20 Dec", age: 5 },
      { code: "INV-11-042", flat: "B-402", period: "November 2026", total: 425000, paid: 425000, status: "Paid", dueIn: -10, dueLabel: "Paid", age: 36 },
      { code: "INV-10-042", flat: "B-402", period: "October 2026", total: 425000, paid: 425000, status: "Paid", dueIn: -40, dueLabel: "Paid", age: 66 },
      { code: "INV-09-042", flat: "B-402", period: "September 2026", total: 410000, paid: 410000, status: "Paid", dueIn: -70, dueLabel: "Paid", age: 96 },
    ];
    for (const row of invoiceRows) {
      await prisma.invoice.create({
        data: {
          code: row.code,
          apartmentId: apt.id,
          flatId: flats[row.flat]?.id ?? null,
          flatLabel: row.flat,
          period: row.period,
          dueDate: daysAgo(-row.dueIn),
          dueLabel: row.dueLabel,
          status: row.status,
          amountPaise: row.total,
          paidPaise: row.paid,
          items: row.period === "December 2026" ? items : items.slice(0, 3),
          createdAt: daysAgo(row.age),
        },
      });
    }

    const paidInvoices = await prisma.invoice.findMany({ where: { apartmentId: apt.id, status: "Paid" } });
    let txn = 88213;
    for (const invoice of paidInvoices) {
      await prisma.payment.create({
        data: {
          code: `TXN-${txn++}`,
          apartmentId: apt.id,
          invoiceId: invoice.id,
          userId: invoice.flatLabel === "B-402" ? priya.id : null,
          flatLabel: invoice.flatLabel,
          amountPaise: invoice.amountPaise,
          method: invoice.flatLabel === "B-402" ? "UPI" : "Razorpay",
          status: "succeeded",
          gateway: "manual",
          receiptNo: `PV-2026-${String(txn)}`,
          createdAt: invoice.createdAt,
        },
      });
    }
    await prisma.payment.create({
      data: {
        code: `TXN-${txn++}`,
        apartmentId: apt.id,
        flatLabel: "C-105",
        amountPaise: 320000,
        method: "UPI",
        status: "pending",
        gateway: "manual",
        createdAt: daysAgo(1),
      },
    });
    await prisma.payment.create({
      data: {
        code: `TXN-${txn++}`,
        apartmentId: apt.id,
        flatLabel: "A-204",
        amountPaise: 435000,
        method: "Card",
        status: "failed",
        gateway: "manual",
        createdAt: daysAgo(3),
      },
    });
  }

  /* ------------------------------- announcements ---------------------------- */

  if ((await prisma.announcement.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.announcement.createMany({
      data: [
        { apartmentId: apt.id, title: "Water supply off tomorrow", body: "10 AM to 1 PM for tank cleaning. Store water tonight.", tag: "Important · Tower B", authorName: "Secretary · Today", bg: "#FF6A33" },
        { apartmentId: apt.id, title: "Lift maintenance", body: "Tower A · Sun, 11 AM", tag: "Lift maintenance", authorName: "Secretary · 12 Dec", bg: "#B7A5FF" },
        { apartmentId: apt.id, title: "General meeting", body: "Owners · 20 Dec, 11 AM", tag: "General meeting", authorName: "Secretary · 10 Dec", bg: "#ACCBFF" },
        { apartmentId: apt.id, title: "Visitor entry rule", body: "Everyone · 1 Dec", tag: "Visitor entry rule", authorName: "Secretary · 1 Dec", bg: "#CDEB6C" },
        { apartmentId: apt.id, title: "Maintenance reminder", body: "Pay by the 20th", tag: "Maintenance reminder", authorName: "Treasurer · 1 Dec", bg: "#FFC45C" },
      ],
    });
  }

  /* ---------------------------------- events -------------------------------- */

  if ((await prisma.communityEvent.count({ where: { apartmentId: apt.id } })) === 0) {
    const eventRows = [
      { title: "Winter carnival", dateLabel: "19 Dec", timeLabel: "5:00 PM", place: "Lawn", going: 84, capacity: 100, bg: "#CDEB6C", day: 3, description: "Food stalls, games for children and music by residents. Open to all flats." },
      { title: "Committee meeting", dateLabel: "21 Dec", timeLabel: "6:00 PM", place: "Clubhouse", going: 12, capacity: 40, bg: "#B7A5FF", day: 5, description: "Monthly committee meeting. Owners are welcome." },
      { title: "Clean-up drive", dateLabel: "28 Dec", timeLabel: "8:00 AM", place: "Tower B lobby", going: 31, capacity: 60, bg: "#ACCBFF", day: 12, description: "Residents and staff clean the common areas together." },
      { title: "New year potluck", dateLabel: "31 Dec", timeLabel: "7:30 PM", place: "Rooftop", going: 80, capacity: 80, bg: "#FFC45C", day: 15, description: "Bring one dish to share. Music and games for all ages." },
    ];
    for (const row of eventRows) {
      await prisma.communityEvent.create({
        data: {
          apartmentId: apt.id,
          title: row.title,
          description: row.description,
          dateLabel: row.dateLabel,
          timeLabel: row.timeLabel,
          place: row.place,
          startsAt: daysAhead(row.day, 17),
          endsAt: daysAhead(row.day, 20),
          capacity: row.capacity,
          goingCount: row.going,
          bg: row.bg,
        },
      });
    }
  }

  /* --------------------------------- workers -------------------------------- */

  if ((await prisma.workerListing.count({ where: { apartmentId: apt.id } })) === 0) {
    const workerRows = [
      { name: "Ramesh Yadav", job: "Plumber", area: "Baner", recommend: 24, verified: true, years: 8, languages: "Marathi, Hindi", hours: "Mon to Sat, 9 AM to 6 PM", rating: 4.8, jobs: 46, tone: "#B7A5FF", phone: "9800000001", quotes: [{ text: "Fixed our leak the same day.", by: "B-201" }, { text: "Fair price and on time.", by: "A-804" }] },
      { name: "Suresh Pawar", job: "Electrician", area: "Baner", recommend: 18, verified: true, years: 6, languages: "Hindi, English", hours: "Mon to Sat, 10 AM to 7 PM", rating: 4.7, jobs: 38, tone: "#FFC45C", phone: "9800000002", quotes: [{ text: "Changed the whole board safely.", by: "C-302" }] },
      { name: "Lata Kamble", job: "Cook", area: "Baner, Aundh", recommend: 11, verified: false, years: 5, languages: "Marathi, Hindi", hours: "Mon to Sat, 8 AM to 8 PM", rating: 4.9, jobs: 71, tone: "#CDEB6C", phone: "9800000003", quotes: [{ text: "Simple food, always on time.", by: "A-110" }] },
      { name: "Imran Khan", job: "Carpenter", area: "Baner", recommend: 14, verified: true, years: 10, languages: "Hindi, Urdu", hours: "Mon to Sat, 9 AM to 6 PM", rating: 4.6, jobs: 23, tone: "#ACCBFF", phone: "9800000004", quotes: [{ text: "Good finish on the wardrobe.", by: "B-105" }] },
      { name: "Deepa Nair", job: "Cleaner", area: "Aundh", recommend: 9, verified: true, years: 4, languages: "Malayalam, Hindi", hours: "Mon to Fri, 9 AM to 5 PM", rating: 4.5, jobs: 17, tone: "#FF6A33", phone: "9800000005", quotes: [{ text: "Careful and quick.", by: "C-801" }] },
    ];
    for (const row of workerRows) {
      await prisma.workerListing.create({
        data: {
          apartmentId: apt.id,
          name: row.name,
          job: row.job,
          phone: row.phone,
          area: row.area,
          recommendCount: row.recommend,
          verified: row.verified,
          years: row.years,
          languages: row.languages,
          hours: row.hours,
          rating: row.rating,
          jobsDone: row.jobs,
          tone: row.tone,
          quotes: { create: row.quotes },
        },
      });
    }
  }

  /* -------------------------------- documents ------------------------------- */

  if ((await prisma.apartmentDocument.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.apartmentDocument.createMany({
      data: [
        { apartmentId: apt.id, name: "Society bylaws", meta: "PDF · 2.4 MB · 4 Nov 2026", category: "Rules", access: "All", tone: "#B7A5FF" },
        { apartmentId: apt.id, name: "AGM minutes, 2026", meta: "PDF · 1.1 MB · 12 Oct 2026", category: "Minutes", access: "All", tone: "#CDEB6C" },
        { apartmentId: apt.id, name: "Audit report, FY 2025-26", meta: "PDF · 3.8 MB · 30 Sep 2026", category: "Finance", access: "Treasurer", tone: "#ACCBFF" },
        { apartmentId: apt.id, name: "Fire safety certificate", meta: "PDF · 640 KB · 18 Aug 2026", category: "Safety", access: "All", tone: "#FFC45C" },
        { apartmentId: apt.id, name: "Vendor contracts", meta: "ZIP · 8.2 MB · 2 Jul 2026", category: "Finance", access: "Committee", tone: "#FF6A33" },
      ],
    });
  }

  /* --------------------------- visitors and family -------------------------- */

  if ((await prisma.visitor.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.visitor.createMany({
      data: [
        { apartmentId: apt.id, userId: priya.id, name: "Amazon delivery", type: "Delivery", flatLabel: "B-402", status: "Approved", createdAt: daysAgo(0) },
        { apartmentId: apt.id, userId: priya.id, name: "Ravi (guest)", type: "Guest", flatLabel: "A-1103", status: "Inside", createdAt: daysAgo(0) },
        { apartmentId: apt.id, userId: priya.id, name: "Plumber – Ramesh", type: "Service", flatLabel: "B-402", status: "Expected", createdAt: daysAgo(1) },
      ],
    });
  }

  if ((await prisma.familyMember.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.familyMember.createMany({
      data: [
        { apartmentId: apt.id, userId: priya.id, name: "Arjun Sharma", relation: "Spouse", flatLabel: "B-402", tone: "#B7A5FF" },
        { apartmentId: apt.id, userId: priya.id, name: "Meera Sharma", relation: "Daughter", flatLabel: "B-402", tone: "#ACCBFF" },
        { apartmentId: apt.id, userId: priya.id, name: "Rahul Mehta", relation: "Tenant", flatLabel: "C-105", tone: "#CDEB6C" },
      ],
    });
  }

  /* --------------------------------- amenities ------------------------------- */

  if ((await prisma.amenityBooking.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.amenityBooking.create({
      data: {
        apartmentId: apt.id,
        userId: priya.id,
        kind: "court",
        name: "Badminton court 1",
        dateLabel: "Today",
        slot: "7 PM",
        players: "Priya, Arjun",
        status: "confirmed",
      },
    });
  }

  /* -------------------------------- daily help ------------------------------- */

  if ((await prisma.dailyStaff.count({ where: { apartmentId: apt.id } })) === 0) {
    const staffRows = [
      { name: "Sunita Bai", role: "Maid", meta: "7 to 11 AM free", rating: 4.8, flats: 12, tone: "#CDEB6C", phone: "9811110001", verified: true },
      { name: "Anita Kale", role: "Cook", meta: "Evenings free", rating: 4.6, flats: 9, tone: "#FFC45C", phone: "9811110002", verified: true },
      { name: "Ramesh Yadav", role: "Driver", meta: "Full day", rating: 4.3, flats: 4, tone: "#ACCBFF", phone: "9811110003", verified: true },
      { name: "Mangal K.", role: "Cleaner", meta: "Afternoons", rating: 4.7, flats: 7, tone: "#B7A5FF", phone: "9811110004", verified: false },
    ];
    const staffIds: { id: string; name: string }[] = [];
    for (const row of staffRows) {
      const created = await prisma.dailyStaff.create({
        data: {
          apartmentId: apt.id,
          name: row.name,
          role: row.role,
          meta: row.meta,
          rating: row.rating,
          flatsCount: row.flats,
          tone: row.tone,
          phone: row.phone,
          idVerified: row.verified,
        },
      });
      staffIds.push({ id: created.id, name: created.name });
    }
    const sunita = staffIds[0]!;
    const today = new Date();
    for (let day = 1; day <= 16; day += 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), day);
      if (date > today) break;
      const status = day === 7 ? "absent" : day === 15 ? "late" : "present";
      await prisma.staffAttendance.create({
        data: { staffId: sunita.id, apartmentId: apt.id, date, status, note: status === "present" ? "In 7:42 AM" : "" },
      });
    }
    await prisma.staffSalary.createMany({
      data: [
        { staffId: sunita.id, apartmentId: apt.id, userId: priya.id, month: "November", amountPaise: 300000, method: "UPI", paidOn: "UPI · 1 Dec" },
        { staffId: sunita.id, apartmentId: apt.id, userId: priya.id, month: "October", amountPaise: 300000, method: "Cash", paidOn: "Cash · 2 Nov" },
      ],
    });
    await prisma.staffNotice.createMany({
      data: [
        { staffId: sunita.id, apartmentId: apt.id, title: "Sunita: leave 18 to 19 Dec", status: "New" },
        { staffId: staffIds[2]!.id, apartmentId: apt.id, title: "Ramesh: late by 30 min", status: "New" },
      ],
    });
  }

  /* ---------------------------------- parcels -------------------------------- */

  if ((await prisma.parcel.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.parcel.createMany({
      data: [
        { apartmentId: apt.id, flatLabel: "B-402", courier: "Amazon", title: "Amazon · 1 box", shelf: "S-07", status: "waiting", code: "7319", arrivedAt: daysAgo(0, 14) },
        { apartmentId: apt.id, flatLabel: "B-402", courier: "Envelope", title: "Courier envelope", shelf: "S-02", status: "waiting", code: "4821", arrivedAt: daysAgo(3, 11) },
        { apartmentId: apt.id, flatLabel: "B-402", courier: "Flipkart", title: "Flipkart · 2 boxes", shelf: "S-04", status: "collected", code: "1904", collectedBy: "Priya", collectedAt: daysAgo(6, 18), arrivedAt: daysAgo(6, 12) },
        { apartmentId: apt.id, flatLabel: "B-402", courier: "Medicine", title: "Medicine delivery", shelf: "Desk", status: "collected", code: "5522", collectedBy: "Arjun", collectedAt: daysAgo(8, 17), arrivedAt: daysAgo(8, 10) },
        { apartmentId: apt.id, flatLabel: "A-401", courier: "Flipkart", title: "Flipkart · 1 box", shelf: "S-04", status: "waiting", code: "6680", arrivedAt: daysAgo(0, 11) },
        { apartmentId: apt.id, flatLabel: "C-105", courier: "Food", title: "Food · 1 box", shelf: "Desk", status: "waiting", code: "2290", arrivedAt: daysAgo(0, 13) },
      ],
    });
  }

  /* -------------------------------- essentials ------------------------------- */

  if ((await prisma.essentialVendor.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.essentialVendor.createMany({
      data: [
        { apartmentId: apt.id, name: "Gokul Dairy", category: "Milk", note: "Milk · 180 flats · 14 paused" },
        { apartmentId: apt.id, name: "AquaPure Water", category: "Water", note: "Water · 92 flats · 11 paused" },
        { apartmentId: apt.id, name: "City News Agency", category: "Newspaper", note: "Newspaper · 76 flats · 7 paused" },
        { apartmentId: apt.id, name: "Baner Fresh Mart", category: "Grocery", note: "Grocery · 64 flats · 2 missed" },
      ],
    });
  }

  if ((await prisma.essentialSubscription.count({ where: { apartmentId: apt.id } })) === 0) {
    const subs = [
      { itemName: "Milk, 1 litre", plan: "Daily", pricePaise: 6800, priceLabel: "Daily · ₹68", paused: false },
      { itemName: "Water can, 20 L", plan: "Weekly", pricePaise: 8000, priceLabel: "Mon, Thu · ₹80", paused: false },
      { itemName: "Times of India", plan: "Daily", pricePaise: 18000, priceLabel: "Daily · ₹180 a month", paused: false },
      { itemName: "Vegetable basket", plan: "Daily", pricePaise: 10000, priceLabel: "Paused till 20 Dec", paused: true, pausedUntil: daysAhead(4) },
    ];
    const createdSubs = [];
    for (const sub of subs) {
      createdSubs.push(
        await prisma.essentialSubscription.create({
          data: { apartmentId: apt.id, userId: priya.id, flatLabel: "B-402", ...sub },
        }),
      );
    }
    const milk = createdSubs[0]!;
    const paper = createdSubs[2]!;
    const orders = [];
    for (let day = 1; day <= 15; day += 1) {
      const date = new Date(new Date().getFullYear(), new Date().getMonth(), day);
      orders.push({ subscriptionId: milk.id, apartmentId: apt.id, date, status: "delivered", amountPaise: 6800 });
      if (day !== 4 && day !== 9) {
        orders.push({ subscriptionId: paper.id, apartmentId: apt.id, date, status: "delivered", amountPaise: 600 });
      }
    }
    await prisma.essentialOrder.createMany({ data: orders });
  }

  /* -------------------------------- lost found ------------------------------- */

  if ((await prisma.lostFoundItem.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.lostFoundItem.createMany({
      data: [
        { apartmentId: apt.id, userId: priya.id, title: "Car keys", type: "Lost", place: "Basement P1", detail: "Two keys on a brown leather keyring.", createdAt: daysAgo(0) },
        { apartmentId: apt.id, userId: admin.id, title: "Blue school bag", type: "Found", place: "Play area", detail: "Blue bag with two books and a water bottle.", heldAt: "Play area bench · Now with security, Gate 1", contactName: "Neha, B-703", createdAt: daysAgo(2) },
        { apartmentId: apt.id, userId: admin.id, title: "Black earphones", type: "Found", place: "Gym", detail: "Black wired earphones with a small case.", heldAt: "Security office, Gate 1", contactName: "Security desk", createdAt: daysAgo(3) },
        { apartmentId: apt.id, userId: priya.id, title: "Kids red cycle", type: "Lost", place: "Tower C", detail: "Red cycle for a 6-year-old, with training wheels.", createdAt: daysAgo(5) },
        { apartmentId: apt.id, userId: admin.id, title: "Document folder", type: "Found", place: "Lobby A", detail: "Brown folder with printed papers.", heldAt: "Security office, Gate 1", contactName: "Security desk", status: "returned", createdAt: daysAgo(7) },
      ],
    });
  }

  /* ------------------------- notifications, committee ----------------------- */

  if ((await prisma.notification.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.notification.createMany({
      data: [
        { apartmentId: apt.id, userId: priya.id, title: "Complaint update", text: "CMP-1042 in progress", icon: "wrench", tone: "#B7A5FF", createdAt: daysAgo(0, 10) },
        { apartmentId: apt.id, title: "Announcement", text: "Water off tomorrow", icon: "megaphone", tone: "#FF6A33", createdAt: daysAgo(0, 9) },
        { apartmentId: apt.id, userId: priya.id, title: "Bill generated", text: "December, ₹4,250", icon: "receipt", tone: "#CDEB6C", createdAt: daysAgo(0, 8) },
        { apartmentId: apt.id, userId: priya.id, title: "Payment successful", text: "Receipt is ready", icon: "check", tone: "#ACCBFF", createdAt: daysAgo(4, 12) },
        { apartmentId: apt.id, title: "Event reminder", text: "Meeting at 6 PM", icon: "calendar", tone: "#FFC45C", createdAt: daysAgo(7, 18) },
      ],
    });
  }

  if ((await prisma.committeeMember.count({ where: { apartmentId: apt.id } })) === 0) {
    await prisma.committeeMember.createMany({
      data: [
        { apartmentId: apt.id, role: "President", name: "Vikram Rao", flatLabel: "A-901" },
        { apartmentId: apt.id, role: "Secretary", name: "Neha Kulkarni", flatLabel: "B-703" },
        { apartmentId: apt.id, role: "Treasurer", name: "Arvind Iyer", flatLabel: "A-401" },
        { apartmentId: apt.id, role: "Maintenance Sec.", name: "Farid Khan", flatLabel: "A-403" },
        { apartmentId: apt.id, role: "Cultural Sec.", name: "Meena Joshi", flatLabel: "C-502" },
        { apartmentId: apt.id, role: "Security Manager", name: "Vacant", flatLabel: "Assign" },
        { apartmentId: apt.id, role: "Garden lead (custom)", name: "Kiran Nair", flatLabel: "C-301" },
      ],
    });
  }

  if ((await prisma.supportTicket.count()) === 0) {
    await prisma.supportTicket.createMany({
      data: [
        { code: "SUP-311", apartmentId: apt.id, apartmentName: apt.name, title: "Bill unpaid after debit", tag: "High", createdAt: daysAgo(0, 9) },
        { code: "SUP-309", apartmentId: apartments[1]?.id ?? null, apartmentName: apartments[1]?.name ?? "", title: "Flat import failed", tag: "Medium", createdAt: daysAgo(1) },
        { code: "SUP-305", apartmentId: null, apartmentName: "Resident", title: "OTP not received", tag: "Medium", createdAt: daysAgo(2) },
      ],
    });
  }

  if ((await prisma.auditLog.count()) === 0) {
    await prisma.auditLog.createMany({
      data: [
        { apartmentId: apt.id, actorName: "System", action: "support.access.granted", meta: "Support agent · Green Meadows, 30 min", createdAt: daysAgo(0, 10) },
        { apartmentId: apt.id, actorName: "Neha Kulkarni", action: "role.permission.changed", meta: "Treasurer: invoice.create", createdAt: daysAgo(0, 9) },
        { apartmentId: apartments[3]?.id ?? apt.id, actorName: "System", action: "payment.webhook.duplicate", meta: "Ignored, Lakeview", createdAt: daysAgo(1) },
        { apartmentId: apt.id, actorName: "Super Admin", action: "subscription.changed", meta: "Trial to Standard", createdAt: daysAgo(1) },
      ],
    });
  }

  console.log(`Seeded ${apartments.length} apartments, ${flatRows.length} flats, users, and all feature data.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
