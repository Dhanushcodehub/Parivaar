import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "../../../components/icons";
import { requireUser } from "../../../lib/guard";
import {
  complaints,
  documents,
  dueBill,
  events,
  notifications,
  payments,
  residents,
  statusTone,
  visitors,
  workers,
} from "../../../lib/demo";

export const dynamic = "force-dynamic";

const sections = [
  "bill",
  "notifications",
  "profile",
  "flats",
  "family",
  "payments",
  "visitors",
  "events",
  "workers",
  "documents",
  "settings",
  "help",
] as const;

type Section = (typeof sections)[number];

const titles: Record<Section, { title: string; sub: string }> = {
  bill: { title: "Maintenance bill", sub: "One bill per flat, every month." },
  notifications: { title: "Notifications", sub: "Updates from your community." },
  profile: { title: "Profile", sub: "Your details and preferences." },
  flats: { title: "My flats", sub: "You have 2 societies and 3 flats." },
  family: { title: "Family members", sub: "People who share your home." },
  payments: { title: "Payment history", sub: "Receipts and refunds." },
  visitors: { title: "Visitors", sub: "Pre-approve guests and deliveries." },
  events: { title: "Events", sub: "Festivals, meetings and drives." },
  workers: { title: "Workers", sub: "Helpers your neighbours trust." },
  documents: { title: "Documents", sub: "Bylaws, minutes and reports." },
  settings: { title: "Settings", sub: "Alerts, language and privacy." },
  help: { title: "Help and support", sub: "Questions and contact." },
};

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function DashboardSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sections.includes(section as Section)) notFound();
  const key = section as Section;
  const user = await requireUser();
  const meta = titles[key];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{meta.title}</h1>
          <p>{meta.sub}</p>
        </div>
        {key === "bill" ? (
          <div className="pagehead__actions">
            <Link className="btn btn--outline btn--sm" href="/dashboard/payments">
              Receipts
            </Link>
            <button className="btn btn--orange btn--sm" type="button">
              Pay ₹4,250 <Icon name="arrowUpRight" size={16} />
            </button>
          </div>
        ) : null}
        {key === "visitors" ? (
          <Link className="btn btn--orange btn--sm" href="/dashboard/visitors">
            <Icon name="plus" size={16} /> New pass
          </Link>
        ) : null}
        {key === "documents" || key === "payments" ? (
          <button className="btn btn--outline btn--sm" type="button">
            <Icon name="download" size={16} /> Download all
          </button>
        ) : null}
      </div>

      {key === "bill" ? <Bill due={dueBill} /> : null}
      {key === "notifications" ? <Notifications /> : null}
      {key === "profile" ? <Profile name={user.name} phone={user.whatsapp} email={user.email} /> : null}
      {key === "flats" ? <Flats /> : null}
      {key === "family" ? <Family /> : null}
      {key === "payments" ? <Payments /> : null}
      {key === "visitors" ? <Visitors /> : null}
      {key === "events" ? <Events /> : null}
      {key === "workers" ? <Workers /> : null}
      {key === "documents" ? <Documents /> : null}
      {key === "settings" ? <Settings /> : null}
      {key === "help" ? <Help /> : null}
    </>
  );
}

function Bill({ due }: { due: typeof dueBill }) {
  return (
    <div className="grid2">
      <div className="stack">
        <section className="due">
          <span className="due__badge">
            <Icon name="clock" size={14} /> {due.due}
          </span>
          <p className="due__label">{due.month}</p>
          <p className="due__amount">{due.amount}</p>
          <div className="due__actions">
            <button className="btn" type="button">
              Pay now <Icon name="arrowUpRight" size={18} />
            </button>
            <button className="btn btn--outline" type="button">
              <Icon name="download" size={16} /> Bill
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>What this bill covers</h2>
            <span className="pill pill--soft">B-402</span>
          </div>
          <table className="table">
            <tbody>
              <tr>
                <td>Maintenance charges</td>
                <td style={{ textAlign: "right" }}>₹2,900</td>
              </tr>
              <tr>
                <td>Sinking fund</td>
                <td style={{ textAlign: "right" }}>₹600</td>
              </tr>
              <tr>
                <td>Water charges</td>
                <td style={{ textAlign: "right" }}>₹450</td>
              </tr>
              <tr>
                <td>Clubhouse and common area</td>
                <td style={{ textAlign: "right" }}>₹300</td>
              </tr>
              <tr>
                <td>
                  <b>Total</b>
                </td>
                <td style={{ textAlign: "right" }}>
                  <b>₹4,250</b>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <div className="stack">
        <section className="card stack">
          <span className="tile tile--lime">
            <Icon name="shield" size={20} />
          </span>
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Pay safely
          </h2>
          <p className="muted small">
            Razorpay handles the payment. Parivaar never stores your card or UPI details.
          </p>
          <div className="filters">
            <span className="chip">UPI</span>
            <span className="chip">Card</span>
            <span className="chip">Net banking</span>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>Past bills</h2>
          </div>
          <div className="list" style={{ paddingBottom: 8 }}>
            {payments.map((item) => (
              <div className="listrow" key={item.id}>
                <span className="tile tile--sm tile--soft">
                  <Icon name="receipt" size={17} />
                </span>
                <div className="grow">
                  <p className="listrow__title">{item.month}</p>
                  <p className="listrow__meta">
                    {item.method} · {item.date}
                  </p>
                </div>
                <span className="listrow__end">{item.amount}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Notifications() {
  const groups = ["Today", "Earlier"];
  return (
    <div className="grid2">
      <section className="panel">
        {groups.map((group) => (
          <div key={group} style={{ paddingBottom: 10 }}>
            <div className="panel__head">
              <h2>{group}</h2>
            </div>
            <div className="list">
              {notifications
                .filter((item) => item.group === group)
                .map((item) => (
                  <div className="listrow" key={item.title + item.time}>
                    <span className={`tile ${item.tone}`}>
                      <Icon name={item.icon} size={20} />
                    </span>
                    <div className="grow">
                      <p className="listrow__title">{item.title}</p>
                      <p className="listrow__meta">{item.text}</p>
                    </div>
                    <span className="listrow__end">{item.time}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </section>

      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Choose what you hear about
        </h2>
        <p className="muted small">Only the updates you pick reach your phone.</p>
        {["Complaint updates", "Bill reminders", "Announcements", "Events", "Visitor arrivals"].map(
          (item, index) => (
            <div className="row row--between" key={item}>
              <span style={{ fontWeight: 600 }}>{item}</span>
              <span className={`pill ${index === 4 ? "pill--soft" : "pill--lime"}`}>
                {index === 4 ? "Off" : "On"}
              </span>
            </div>
          ),
        )}
        <Link className="btn btn--outline btn--block" href="/dashboard/settings">
          Open settings
        </Link>
      </section>
    </div>
  );
}

function Profile({ name, phone, email }: { name: string; phone: string; email: string }) {
  const rows = [
    { label: "My flats", meta: "2 societies, 3 flats", href: "/dashboard/flats", icon: "building" as const, tone: "tile--orange" },
    { label: "Family members", meta: "Arjun, Meera", href: "/dashboard/family", icon: "users" as const, tone: "tile--lavender" },
    { label: "Payment history", meta: "Receipts and refunds", href: "/dashboard/payments", icon: "receipt" as const, tone: "tile--lime" },
    { label: "Settings", meta: "Alerts, language, privacy", href: "/dashboard/settings", icon: "sun" as const, tone: "tile--sky" },
    { label: "Help and support", meta: "Questions and contact", href: "/dashboard/help", icon: "help" as const, tone: "tile--sun" },
  ];
  return (
    <div className="grid2">
      <div className="stack">
        <section className="profilecard">
          <span className="avatar" style={{ width: 64, height: 64, background: "#ffc45c" }}>
            {name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")}
          </span>
          <div className="grow">
            <h2>{name}</h2>
            <p>+91 {phone}</p>
            <p>{email}</p>
          </div>
          <button className="btn btn--outline btn--sm" type="button">
            Edit
          </button>
        </section>

        <div className="list">
          {rows.map((row) => (
            <Link className="listrow" href={row.href} key={row.label} style={{ padding: 14 }}>
              <span className={`tile ${row.tone}`}>
                <Icon name={row.icon} size={20} />
              </span>
              <div className="grow">
                <p className="listrow__title">{row.label}</p>
                <p className="listrow__meta">{row.meta}</p>
              </div>
              <Icon name="chevronRight" size={18} />
            </Link>
          ))}
        </div>
      </div>

      <div className="stack">
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Your role
          </h2>
          <span className="pill pill--orange">Owner, self-occupied</span>
          <p className="muted small">Green Meadows · B-402 · Floor 4 · 2 BHK · 1,180 sq ft</p>
        </section>
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Verified contact
          </h2>
          <div className="row row--between">
            <span>Gmail</span>
            <span className="pill pill--lime">Verified</span>
          </div>
          <div className="row row--between">
            <span>WhatsApp</span>
            <span className="pill pill--lime">Verified</span>
          </div>
        </section>
      </div>
    </div>
  );
}

function Flats() {
  const flats = [
    {
      label: "Owner, self-occupied",
      id: "B-402",
      bg: "#ff6a33",
      lines: ["Green Meadows · Current", "Floor 4 · 2 BHK · 1,180 sq ft"],
    },
    {
      label: "Owner, rented",
      id: "C-105",
      bg: "#b7a5ff",
      lines: ["Green Meadows", "Floor 1 · 1 BHK · Tenant: Rahul"],
    },
    {
      label: "Family member",
      id: "A-1103",
      bg: "#accbff",
      lines: ["Lakeview Heights", "Whitefield, Bengaluru"],
    },
  ];
  return (
    <div className="stack">
      <div className="grid3">
        {flats.map((flat) => (
          <section className="flatcard" style={{ background: flat.bg }} key={flat.id}>
            <span className="flatcard__label">{flat.label}</span>
            <Icon className="flatcard__arrow" name="arrowUpRight" size={20} />
            <p className="flatcard__id">{flat.id}</p>
            {flat.lines.map((line) => (
              <p className="flatcard__meta" key={line}>
                {line}
              </p>
            ))}
          </section>
        ))}
      </div>
      <section className="empty">
        <span className="empty__icon">
          <Icon name="plus" size={22} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Request to add a flat
        </h2>
        <p className="muted small">The apartment admin approves every request.</p>
        <button className="btn" type="button">
          Request a flat <Icon name="arrowUpRight" size={18} />
        </button>
      </section>
    </div>
  );
}

function Family() {
  const members = [
    { name: "Arjun Sharma", role: "Spouse", flat: "B-402", phone: "98765 43211", tone: "tile--lavender" },
    { name: "Meera Sharma", role: "Daughter", flat: "B-402", phone: "—", tone: "tile--sky" },
    { name: "Rahul Mehta", role: "Tenant", flat: "C-105", phone: "98111 22334", tone: "tile--lime" },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Members</h2>
          <button className="btn btn--outline btn--sm" type="button">
            <Icon name="plus" size={15} /> Add
          </button>
        </div>
        <div className="list" style={{ paddingBottom: 10 }}>
          {members.map((member) => (
            <div className="listrow" key={member.name}>
              <span className={`tile ${member.tone}`}>
                <Icon name="user" size={20} />
              </span>
              <div className="grow">
                <p className="listrow__title">{member.name}</p>
                <p className="listrow__meta">
                  {member.role} · {member.flat}
                </p>
              </div>
              <span className="listrow__end">{member.phone}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Who can see your flat
        </h2>
        <p className="muted small">
          Family members see bills and complaints for the flat. Only you can remove a member.
        </p>
        <span className="pill pill--lavender">Committee sees name and flat only</span>
      </section>
    </div>
  );
}

function Payments() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Receipts</h2>
          <span className="small muted">Total paid ₹16,700</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Method</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Amount</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {payments.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.month}</b>
                  <div className="small muted">{item.id}</div>
                </td>
                <td>{item.method}</td>
                <td>{item.date}</td>
                <td style={{ textAlign: "right" }}>{item.amount}</td>
                <td style={{ textAlign: "right" }}>
                  <span className="pill pill--lime">Paid</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card stack">
        <span className="tile tile--sky">
          <Icon name="wallet" size={20} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          All receipts in one place
        </h2>
        <p className="muted small">Download a receipt for any month. Refunds appear here too.</p>
        <button className="btn btn--outline btn--block" type="button">
          <Icon name="download" size={16} /> Download all receipts
        </button>
      </section>
    </div>
  );
}

function Visitors() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Today at the gate</h2>
          <span className="pill pill--sky">4 entries</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Flat</th>
              <th>Type</th>
              <th>In</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visitors.map((visitor) => (
              <tr key={visitor.name}>
                <td>
                  <b>{visitor.name}</b>
                </td>
                <td>{visitor.flat}</td>
                <td>{visitor.type}</td>
                <td>{visitor.in}</td>
                <td>
                  <span className={`pill ${visitor.status === "Inside" ? "pill--lime" : "pill--soft"}`}>
                    {visitor.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card stack">
        <span className="tile tile--orange">
          <Icon name="scan" size={20} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          A pass for your guest
        </h2>
        <p className="muted small">The guard sees the pass at the gate. No phone call needed.</p>
        <button className="btn btn--block" type="button">
          Create a visitor pass <Icon name="arrowUpRight" size={18} />
        </button>
      </section>
    </div>
  );
}

function Events() {
  return (
    <div className="grid2">
      <div className="stack">
        <div className="grid2" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {events.map((event) => (
            <section className={`highlight ${event.tone}`} key={event.title}>
              <span className="pill">{event.date}</span>
              <h3>{event.title}</h3>
              <p>
                {event.place}, {event.time}
              </p>
            </section>
          ))}
        </div>
      </div>
      <section className="panel">
        <div className="panel__head">
          <h2>Who is coming</h2>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {events.map((event) => (
            <div className="listrow" key={event.title}>
              <span className="tile tile--sm tile--soft">
                <Icon name="users" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">{event.title}</p>
                <p className="listrow__meta">{event.place}</p>
              </div>
              <span className="listrow__end">{event.going} going</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Workers() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Trusted workers</h2>
          <div className="filters">
            <span className="chip chip--on">All</span>
            <span className="chip">Plumbing</span>
            <span className="chip">Electrical</span>
          </div>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {workers.map((worker) => (
            <div className="listrow" key={worker.name}>
              <span className={`tile ${worker.tone}`}>
                <Icon name="user" size={20} />
              </span>
              <div className="grow">
                <p className="listrow__title">{worker.name}</p>
                <p className="listrow__meta">
                  {worker.job} · {worker.rating} ★ · {worker.jobs} jobs
                </p>
              </div>
              <button className="iconbtn iconbtn--sm" type="button" aria-label={`Call ${worker.name}`}>
                <Icon name="phone" size={17} />
              </button>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Listed by your admins
        </h2>
        <p className="muted small">
          Every worker on this list is checked by the committee. Report a problem to remove one.
        </p>
        <span className="pill pill--lime">5 verified workers</span>
      </section>
    </div>
  );
}

function Documents() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Society files</h2>
          <span className="small muted">5 files</span>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {documents.map((doc) => (
            <div className="listrow" key={doc.name}>
              <span className={`tile ${doc.tone}`}>
                <Icon name="file" size={20} />
              </span>
              <div className="grow">
                <p className="listrow__title">{doc.name}</p>
                <p className="listrow__meta">
                  {doc.type} · {doc.updated}
                </p>
              </div>
              <button className="iconbtn iconbtn--sm" type="button" aria-label={`Download ${doc.name}`}>
                <Icon name="download" size={17} />
              </button>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <span className="tile tile--lime">
          <Icon name="lock" size={20} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Only your society
        </h2>
        <p className="muted small">
          Documents stay inside Green Meadows. Other apartments never see them.
        </p>
      </section>
    </div>
  );
}

function Settings() {
  const rows = [
    { label: "Push alerts", value: "On", tone: "pill--lime" },
    { label: "WhatsApp updates", value: "On", tone: "pill--lime" },
    { label: "Language", value: "English", tone: "pill--soft" },
    { label: "Show my number to neighbours", value: "Off", tone: "pill--soft" },
    { label: "Privacy", value: "Only my flat", tone: "pill--soft" },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Preferences</h2>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {rows.map((row) => (
            <div className="listrow" key={row.label}>
              <div className="grow">
                <p className="listrow__title">{row.label}</p>
              </div>
              <span className={`pill ${row.tone}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="stack">
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Account
          </h2>
          <p className="muted small">Signed in with Gmail and a WhatsApp number.</p>
          <Link className="btn btn--outline btn--block" href="/dashboard/profile">
            View profile
          </Link>
        </section>
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Danger zone
          </h2>
          <p className="muted small">Leave this apartment. Your old bills stay with the committee.</p>
          <button className="btn btn--outline btn--block" type="button">
            Leave Green Meadows
          </button>
        </section>
      </div>
    </div>
  );
}

function Help() {
  const faqs = [
    { q: "How do I pay maintenance?", a: "Open Maintenance, then Pay now. UPI, card and net banking work." },
    { q: "Who approves my flat request?", a: "The apartment admin approves every request. You get a notification." },
    { q: "How do I track a complaint?", a: "Open Complaints. Each complaint shows its status and the person assigned." },
    { q: "Can I change my flat?", a: "Yes. Add the new flat from My flats. The admin approves it." },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Common questions</h2>
        </div>
        <div className="stack" style={{ paddingBottom: 8 }}>
          {faqs.map((faq) => (
            <div className="listrow" key={faq.q} style={{ alignItems: "flex-start" }}>
              <span className="tile tile--sm tile--soft">
                <Icon name="help" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">{faq.q}</p>
                <p className="listrow__meta">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="stack">
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Talk to your committee
          </h2>
          <p className="muted small">Asha Rao, President · Green Meadows</p>
          <a className="btn btn--block" href="tel:+919876500000">
            <Icon name="phone" size={17} /> Call the committee
          </a>
          <a className="btn btn--outline btn--block" href="mailto:help@parivaar.app">
            Email support
          </a>
        </section>
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Your complaints
          </h2>
          <p className="muted small">{complaints.filter((item) => item.status !== "Resolved").length} open now.</p>
          <Link className="btn btn--outline btn--block" href="/dashboard/complaints">
            Open complaints
          </Link>
        </section>
      </div>
    </div>
  );
}
