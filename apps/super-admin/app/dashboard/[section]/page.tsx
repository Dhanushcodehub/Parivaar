import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "../../../components/icons";

const sections = [
  "communities",
  "admins",
  "subscriptions",
  "payments",
  "monitor",
  "support",
  "reports",
  "audit",
  "settings",
] as const;

type Section = (typeof sections)[number];

const meta: Record<Section, { title: string; sub: string }> = {
  communities: { title: "Communities", sub: "Every apartment on the platform, and who runs it." },
  admins: { title: "Administrators", sub: "One person, one apartment, the rights they need." },
  subscriptions: { title: "Subscriptions", sub: "One plan per apartment. Billing and renewals." },
  payments: { title: "Payments", sub: "Subscription money in. Refunds and failures." },
  monitor: { title: "Monitor", sub: "Uptime, queues and the health of every service." },
  support: { title: "Support", sub: "Tickets from admins and residents." },
  reports: { title: "Reports", sub: "Platform numbers for the month." },
  audit: { title: "Audit log", sub: "Who looked at what, and when." },
  settings: { title: "Global settings", sub: "Plans, defaults and platform rules." },
};

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function PlatformSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section as Section)) notFound();
  const key = section as Section;

  return (
    <>
      <div className="sa-pagehead">
        <div>
          <h1>{meta[key].title}</h1>
          <p>{meta[key].sub}</p>
        </div>
        <div className="sa-pagehead__actions">
          {key === "communities" ? (
            <Link className="btn btn--orange btn--sm" href="/dashboard/communities/new">
              <Icon name="plus" size={16} /> Create community
            </Link>
          ) : null}
          {key === "admins" ? (
            <button className="btn btn--orange btn--sm" type="button">
              <Icon name="plus" size={16} /> Invite admin
            </button>
          ) : null}
          {key === "audit" || key === "reports" ? (
            <button className="btn btn--outline btn--sm" type="button">
              <Icon name="download" size={16} /> Export
            </button>
          ) : null}
        </div>
      </div>

      {key === "communities" ? <Communities /> : null}
      {key === "admins" ? <Admins /> : null}
      {key === "subscriptions" ? <Subscriptions /> : null}
      {key === "payments" ? <Payments /> : null}
      {key === "monitor" ? <Monitor /> : null}
      {key === "support" ? <Support /> : null}
      {key === "reports" ? <Reports /> : null}
      {key === "audit" ? <Audit /> : null}
      {key === "settings" ? <Settings /> : null}
    </>
  );
}

const communityRows = [
  { name: "Green Meadows", city: "Pune", flats: 120, residents: 110, plan: "Active", tone: "pill--lime" },
  { name: "Lakeview Heights", city: "Bengaluru", flats: 240, residents: 214, plan: "Active", tone: "pill--lime" },
  { name: "Sunrise Enclave", city: "Hyderabad", flats: 96, residents: 81, plan: "Trial", tone: "pill--sun" },
  { name: "Palm Grove", city: "Chennai", flats: 60, residents: 57, plan: "Active", tone: "pill--lime" },
  { name: "River Walk", city: "Ahmedabad", flats: 150, residents: 0, plan: "Setup", tone: "pill--sky" },
  { name: "Hill Crest", city: "Dehradun", flats: 44, residents: 39, plan: "Past due", tone: "pill--orange" },
];

function Communities() {
  return (
    <>
      <div className="sa-stats">
        <div className="stat stat--ink">
          <span className="stat__value">42</span>
          <span className="stat__label">Communities</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">8,240</span>
          <span className="stat__label">Residents</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">3,180</span>
          <span className="stat__label">Flats on the platform</span>
        </div>
        <div className="stat stat--sun">
          <span className="stat__value">3</span>
          <span className="stat__label">On trial</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>All communities</h2>
          <div className="filters">
            <span className="chip chip--on">All</span>
            <span className="chip">Active</span>
            <span className="chip">Trial</span>
            <span className="chip">Past due</span>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Community</th>
              <th>Flats</th>
              <th>Residents</th>
              <th>Admin</th>
              <th>Plan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {communityRows.map((community) => (
              <tr key={community.name}>
                <td>
                  <b>{community.name}</b>
                  <div className="small muted">{community.city}</div>
                </td>
                <td>{community.flats}</td>
                <td>{community.residents}</td>
                <td>Asha Rao</td>
                <td>
                  <span className={`pill ${community.tone}`}>{community.plan}</span>
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className="small muted">Open</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Admins() {
  const admins = [
    { name: "Asha Rao", community: "Green Meadows", role: "President", status: "Active" },
    { name: "Vikram Joshi", community: "Lakeview Heights", role: "Secretary", status: "Active" },
    { name: "Meera Iyer", community: "Lakeview Heights", role: "Treasurer", status: "Active" },
    { name: "Rohit Desai", community: "Sunrise Enclave", role: "President", status: "Trial" },
    { name: "Faisal Khan", community: "River Walk", role: "Setup", status: "Invited" },
  ];
  return (
    <div className="sa-grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Platform admins</h2>
          <span className="small muted">126 people</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Community</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.name}>
                <td>
                  <b>{admin.name}</b>
                </td>
                <td>{admin.community}</td>
                <td>{admin.role}</td>
                <td>
                  <span className={`pill ${admin.status === "Active" ? "pill--lime" : "pill--sun"}`}>
                    {admin.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>Admin rules</h2>
        <p className="muted small">
          Every apartment has at least one admin. Only the platform can create the first admin. Committee
          roles stay inside the apartment.
        </p>
        <span className="pill pill--lavender">Private data needs a reason</span>
      </section>
    </div>
  );
}

function Subscriptions() {
  return (
    <div className="sa-grid2">
      <div className="stack">
        <section className="due">
          <span className="due__badge">
            <Icon name="check" size={14} /> One plan
          </span>
          <p style={{ fontWeight: 700 }}>Parivaar apartment plan</p>
          <p className="due__amount">₹2,400</p>
          <p style={{ fontWeight: 700 }}>per apartment · per month</p>
          <p className="small">42 active · 3 on trial · 1 past due</p>
        </section>
        <section className="panel">
          <div className="panel__head">
            <h2>Renewals this month</h2>
          </div>
          <table className="table">
            <tbody>
              {[
                ["Green Meadows", "31 Dec", "₹2,400", "Active"],
                ["Lakeview Heights", "31 Dec", "₹4,800", "Active"],
                ["Sunrise Enclave", "27 Dec", "₹0", "Trial"],
                ["Hill Crest", "20 Dec", "₹2,400", "Past due"],
              ].map((row) => (
                <tr key={row[0]}>
                  <td>
                    <b>{row[0]}</b>
                  </td>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                  <td>
                    <span className={`pill ${row[3] === "Active" ? "pill--lime" : row[3] === "Trial" ? "pill--sun" : "pill--orange"}`}>
                      {row[3]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>How billing works</h2>
        <p className="muted small">
          One plan for each apartment. The charge follows the number of flats, not the number of people.
          Razorpay collects the payment. A failed payment keeps the community live for 7 days.
        </p>
        <div className="row row--between">
          <span>Small (up to 60 flats)</span>
          <span className="pill pill--soft">₹1,800</span>
        </div>
        <div className="row row--between">
          <span>Standard (61 to 200 flats)</span>
          <span className="pill pill--lime">₹2,400</span>
        </div>
        <div className="row row--between">
          <span>Large (200+ flats)</span>
          <span className="pill pill--soft">₹4,800</span>
        </div>
      </section>
    </div>
  );
}

function Payments() {
  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Last payments</h2>
        <div className="filters">
          <span className="chip chip--on">All</span>
          <span className="chip">Paid</span>
          <span className="chip">Failed</span>
          <span className="chip">Refunded</span>
        </div>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Community</th>
            <th>Invoice</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Green Meadows", "INV-2201", "₹2,400", "UPI", "1 Dec", "Paid"],
            ["Lakeview Heights", "INV-2200", "₹4,800", "Card", "1 Dec", "Paid"],
            ["Palm Grove", "INV-2199", "₹1,800", "UPI", "1 Dec", "Paid"],
            ["Sunrise Enclave", "INV-2198", "₹0", "—", "1 Dec", "Trial"],
            ["Hill Crest", "INV-2197", "₹2,400", "UPI", "1 Dec", "Failed"],
            ["River Walk", "INV-2196", "₹2,400", "Net banking", "30 Nov", "Refunded"],
          ].map((row) => (
            <tr key={row[1]}>
              <td>
                <b>{row[0]}</b>
              </td>
              <td>{row[1]}</td>
              <td>{row[2]}</td>
              <td>{row[3]}</td>
              <td>{row[4]}</td>
              <td>
                <span
                  className={`pill ${
                    row[5] === "Paid" ? "pill--lime" : row[5] === "Failed" ? "pill--orange" : "pill--soft"
                  }`}
                >
                  {row[5]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Monitor() {
  const services = [
    { name: "API", value: "99.98%", tone: "pill--lime", note: "p95 180 ms" },
    { name: "Database", value: "99.99%", tone: "pill--lime", note: "12 ms average" },
    { name: "Payment webhook", value: "97.2%", tone: "pill--sun", note: "1 retry queued" },
    { name: "WhatsApp sender", value: "99.1%", tone: "pill--lime", note: "312 sent today" },
    { name: "File storage", value: "100%", tone: "pill--lime", note: "3.2 GB used" },
  ];
  return (
    <div className="sa-grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Services</h2>
          <span className="pill pill--lime">All good</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Uptime</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.name}>
                <td>
                  <b>{service.name}</b>
                </td>
                <td>
                  <span className={`pill ${service.tone}`}>{service.value}</span>
                </td>
                <td>{service.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>Today</h2>
        <div className="row row--between">
          <span>Requests</span>
          <b>184,200</b>
        </div>
        <div className="row row--between">
          <span>Errors</span>
          <b>36</b>
        </div>
        <div className="row row--between">
          <span>New residents</span>
          <b>58</b>
        </div>
        <div className="row row--between">
          <span>Bills paid</span>
          <b>₹2,41,000</b>
        </div>
      </section>
    </div>
  );
}

function Support() {
  const tickets = [
    { id: "T-881", from: "Lakeview Heights", subject: "Admin cannot publish bills", age: "2h", status: "Open" },
    { id: "T-878", from: "Priya Sharma", subject: "Payment failed, money left", age: "5h", status: "Open" },
    { id: "T-874", from: "Sunrise Enclave", subject: "Trial questions", age: "1d", status: "Waiting" },
    { id: "T-870", from: "Palm Grove", subject: "Add a second admin", age: "2d", status: "Solved" },
  ];
  return (
    <div className="sa-grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Open tickets</h2>
          <span className="pill pill--orange">2 open</span>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {tickets.map((ticket) => (
            <div className="listrow listrow--soft" key={ticket.id}>
              <span className="tile tile--sm tile--lavender">
                <Icon name="help" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">{ticket.subject}</p>
                <p className="listrow__meta">
                  {ticket.id} · {ticket.from}
                </p>
              </div>
              <span className="listrow__end">{ticket.age}</span>
              <span className={`pill ${ticket.status === "Solved" ? "pill--lime" : "pill--soft"}`}>
                {ticket.status}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>First reply</h2>
        <p className="muted small">We answer within one working day.</p>
        <div className="row row--between">
          <span>Average first reply</span>
          <b>3h 12m</b>
        </div>
        <div className="row row--between">
          <span>Solved this week</span>
          <b>41</b>
        </div>
        <div className="row row--between">
          <span>Satisfaction</span>
          <span className="pill pill--lime">4.8 / 5</span>
        </div>
      </section>
    </div>
  );
}

function Reports() {
  return (
    <>
      <div className="sa-stats">
        <div className="stat stat--ink">
          <span className="stat__value">₹1.2 Cr</span>
          <span className="stat__label">Bills processed this year</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">₹12.1 L</span>
          <span className="stat__label">Subscription revenue</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">86%</span>
          <span className="stat__label">Resident activation</span>
        </div>
        <div className="stat stat--sun">
          <span className="stat__value">96%</span>
          <span className="stat__label">Complaint closure</span>
        </div>
      </div>
      <section className="panel">
        <div className="panel__head">
          <h2>Monthly report, December</h2>
          <button className="btn btn--outline btn--sm" type="button">
            <Icon name="download" size={15} /> PDF
          </button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Community</th>
              <th>Flats</th>
              <th>Bills paid</th>
              <th>Complaints closed</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Green Meadows", 120, "88%", "94%", "₹2,400"],
              ["Lakeview Heights", 240, "92%", "97%", "₹4,800"],
              ["Sunrise Enclave", 96, "71%", "89%", "₹0"],
              ["Palm Grove", 60, "95%", "98%", "₹1,800"],
            ].map((row) => (
              <tr key={row[0] as string}>
                <td>
                  <b>{row[0]}</b>
                </td>
                <td>{row[1]}</td>
                <td>{row[2]}</td>
                <td>{row[3]}</td>
                <td>{row[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Audit() {
  const log = [
    { action: "Viewed resident list", who: "Platform admin", at: "Today, 11:02", detail: "Green Meadows · reason: support ticket T-881" },
    { action: "Created community", who: "Platform admin", at: "Yesterday, 16:40", detail: "River Walk · Ahmedabad" },
    { action: "Changed plan", who: "Platform admin", at: "Yesterday, 12:15", detail: "Lakeview Heights to Large" },
    { action: "Assigned admin", who: "Platform admin", at: "18 Dec, 10:22", detail: "Faisal Khan to River Walk" },
    { action: "Refund", who: "Platform admin", at: "17 Dec, 14:08", detail: "INV-2196 · ₹2,400" },
  ];
  return (
    <div className="sa-grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Platform actions</h2>
          <span className="small muted">Last 7 days</span>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {log.map((item) => (
            <div className="listrow listrow--soft" key={item.action + item.at}>
              <span className="tile tile--sm tile--sky">
                <Icon name="shield" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">{item.action}</p>
                <p className="listrow__meta">{item.detail}</p>
                <p className="small muted">
                  {item.who} · {item.at}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>Private by default</h2>
        <p className="muted small">
          A platform admin cannot open a complaint, a bill or a chat without a reason. The reason goes in
          this log. The resident is told.
        </p>
        <span className="pill pill--lavender">Kept for 24 months</span>
      </section>
    </div>
  );
}

function Settings() {
  return (
    <div className="sa-grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Plan prices</h2>
        </div>
        <div className="stack" style={{ paddingBottom: 12 }}>
          {[
            ["Small · up to 60 flats", "₹1,800"],
            ["Standard · 61 to 200 flats", "₹2,400"],
            ["Large · 200+ flats", "₹4,800"],
            ["Trial length", "30 days"],
          ].map(([label, value]) => (
            <div className="row row--between" key={label} style={{ background: "#faf8f3", borderRadius: 16, padding: "12px 14px" }}>
              <span>{label}</span>
              <b>{value}</b>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 style={{ fontSize: 20 }}>Platform defaults</h2>
        <div className="row row--between">
          <span>Late fee after 10 days</span>
          <span className="pill pill--soft">₹100</span>
        </div>
        <div className="row row--between">
          <span>New community needs approval</span>
          <span className="pill pill--lime">On</span>
        </div>
        <div className="row row--between">
          <span>Resident invites</span>
          <span className="pill pill--lime">Need admin approval</span>
        </div>
        <div className="row row--between">
          <span>Language</span>
          <span className="pill pill--soft">English</span>
        </div>
        <button className="btn btn--block" type="button">
          Save changes
        </button>
      </section>
    </div>
  );
}
