import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "../../../components/icons";
import {
  audit,
  bills,
  complaints,
  documents,
  events,
  residents,
  roles,
  statusTone,
  towers,
  visitors,
  workers,
} from "../../../lib/demo";

export const dynamic = "force-dynamic";

const sections = [
  "residents",
  "complaints",
  "bills",
  "towers",
  "invites",
  "roles",
  "announcements",
  "events",
  "workers",
  "documents",
  "visitors",
  "subscription",
  "audit",
  "settings",
  "help",
] as const;

type Section = (typeof sections)[number];

const meta: Record<Section, { title: string; sub: string }> = {
  residents: { title: "Residents", sub: "Approve people and keep every flat up to date." },
  complaints: { title: "Complaints", sub: "Move each problem to the person who can fix it." },
  bills: { title: "Maintenance bills", sub: "One bill per flat, every month." },
  towers: { title: "Towers and flats", sub: "The shape of your society." },
  invites: { title: "Invites", sub: "One code for one flat. The admin approves every join." },
  roles: { title: "Roles and permissions", sub: "Give each committee member only what they need." },
  announcements: { title: "Announcements", sub: "One notice reaches every flat." },
  events: { title: "Events", sub: "Festivals, meetings and drives." },
  workers: { title: "Workers", sub: "Admins list the workers residents can trust." },
  documents: { title: "Documents", sub: "Bylaws, minutes and reports in one place." },
  visitors: { title: "Visitors", sub: "Who came in, and when." },
  subscription: { title: "Subscription", sub: "One plan for the whole apartment." },
  audit: { title: "Audit trail", sub: "Every important action has a name and a time." },
  settings: { title: "Settings", sub: "Society details and defaults." },
  help: { title: "Help and support", sub: "We answer within one working day." },
};

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section as Section)) notFound();
  const key = section as Section;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{meta[key].title}</h1>
          <p>{meta[key].sub}</p>
        </div>
        <Actions section={key} />
      </div>

      {key === "residents" ? <ResidentsPage /> : null}
      {key === "complaints" ? <ComplaintsPage /> : null}
      {key === "bills" ? <BillsPage /> : null}
      {key === "towers" ? <TowersPage /> : null}
      {key === "invites" ? <InvitesPage /> : null}
      {key === "roles" ? <RolesPage /> : null}
      {key === "announcements" ? <AnnouncementsPage /> : null}
      {key === "events" ? <EventsPage /> : null}
      {key === "workers" ? <WorkersPage /> : null}
      {key === "documents" ? <DocumentsPage /> : null}
      {key === "visitors" ? <VisitorsPage /> : null}
      {key === "subscription" ? <SubscriptionPage /> : null}
      {key === "audit" ? <AuditPage /> : null}
      {key === "settings" ? <SettingsPage /> : null}
      {key === "help" ? <HelpPage /> : null}
    </>
  );
}

function Actions({ section }: { section: Section }) {
  const button = (() => {
    switch (section) {
      case "residents":
        return "Invite resident";
      case "complaints":
        return "Assign complaint";
      case "bills":
        return "Publish bills";
      case "towers":
        return "Add tower";
      case "invites":
        return "Create invite";
      case "roles":
        return "Add role";
      case "announcements":
        return "New notice";
      case "events":
        return "New event";
      case "workers":
        return "Add worker";
      case "documents":
        return "Upload file";
      case "visitors":
        return "New pass";
      case "subscription":
        return "Manage plan";
      case "audit":
        return "Export log";
      case "settings":
        return "Save changes";
      case "help":
        return "Contact support";
      default:
        return "";
    }
  })();

  return (
    <div className="pagehead__actions">
      <button className="btn btn--orange btn--sm" type="button">
        <Icon name={section === "documents" ? "download" : "plus"} size={16} /> {button}
      </button>
    </div>
  );
}

function ResidentsPage() {
  const pending = residents.filter((person) => person.status === "Pending");
  return (
    <>
      <div className="grid4">
        <div className="stat stat--lime">
          <span className="stat__value">110</span>
          <span className="stat__label">Approved residents</span>
        </div>
        <div className="stat stat--sun">
          <span className="stat__value">{pending.length}</span>
          <span className="stat__label">Waiting for approval</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">120</span>
          <span className="stat__label">Flats in the society</span>
        </div>
        <div className="stat stat--sky">
          <span className="stat__value">8</span>
          <span className="stat__label">Vacant flats</span>
        </div>
      </div>

      <div className="grid2">
        <section className="panel">
          <div className="panel__head">
            <h2>All residents</h2>
            <div className="filters">
              <span className="chip chip--on">All</span>
              <span className="chip">Owners</span>
              <span className="chip">Tenants</span>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Flat</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {residents.map((person) => (
                <tr key={person.flat + person.name}>
                  <td>
                    <b>{person.name}</b>
                  </td>
                  <td>{person.flat}</td>
                  <td>{person.role}</td>
                  <td>{person.phone}</td>
                  <td>
                    <span className={`pill ${person.status === "Pending" ? "pill--sun" : "pill--lime"}`}>
                      {person.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Requests to join
          </h2>
          <p className="muted small">An invite code alone does not let a person in. You approve.</p>
          {pending.map((person) => (
            <div className="listrow" key={person.name} style={{ background: "#f5f2ea" }}>
              <span className="avatar" style={{ background: "#ffc45c", width: 40, height: 40 }}>
                {person.name.slice(0, 1)}
              </span>
              <div className="grow">
                <p className="listrow__title">{person.name}</p>
                <p className="listrow__meta">
                  {person.flat} · {person.phone}
                </p>
              </div>
              <button className="btn btn--sm" type="button">
                Approve
              </button>
            </div>
          ))}
          <Link className="btn btn--outline btn--block" href="/admin/invites">
            See all invites
          </Link>
        </section>
      </div>
    </>
  );
}

function ComplaintsPage() {
  const columns = ["Submitted", "Under review", "In progress", "Resolved"] as const;
  return (
    <>
      <div className="kanban">
        {columns.map((column) => {
          const items = complaints.filter((item) =>
            column === "In progress"
              ? item.status === "In progress" || item.status === "Assigned" || item.status === "On hold"
              : item.status === column,
          );
          return (
            <div className="kanban__col" key={column}>
              <div className="kanban__head">
                <span className={`pill ${statusTone[column]}`}>{column}</span>
                <span className="muted">{items.length}</span>
              </div>
              {items.map((item) => (
                <div className="kanban__card" key={item.id}>
                  <span className="small muted">
                    {item.id} · {item.flat}
                  </span>
                  <b>{item.title}</b>
                  <span className="small muted">{item.assigned}</span>
                </div>
              ))}
              {items.length === 0 ? (
                <p className="small muted" style={{ padding: 8 }}>
                  Nothing here.
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>All complaints</h2>
          <div className="filters">
            <span className="chip chip--on">This month</span>
            <span className="chip">Last month</span>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Complaint</th>
              <th>Flat</th>
              <th>Assigned</th>
              <th>Raised</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.title}</b>
                  <div className="small muted">{item.id}</div>
                </td>
                <td>{item.flat}</td>
                <td>{item.assigned}</td>
                <td>{item.raised}</td>
                <td>
                  <span className={`pill ${statusTone[item.status]}`}>{item.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function BillsPage() {
  return (
    <>
      <div className="grid4">
        <div className="stat stat--ink">
          <span className="stat__value">₹4.8L</span>
          <span className="stat__label">Billed this month</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">₹51,000</span>
          <span className="stat__label">Collected</span>
        </div>
        <div className="stat stat--orange">
          <span className="stat__value">₹12,600</span>
          <span className="stat__label">Still due</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">10%</span>
          <span className="stat__label">Flats paid</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>December 2026</h2>
          <div className="filters">
            <span className="chip chip--on">All</span>
            <span className="chip">Due</span>
            <span className="chip">Paid</span>
            <span className="chip">Overdue</span>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Flat</th>
              <th>Resident</th>
              <th>Amount</th>
              <th>Paid on</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.flat}>
                <td>
                  <b>{bill.flat}</b>
                </td>
                <td>{bill.resident}</td>
                <td>{bill.amount}</td>
                <td>{bill.paidOn}</td>
                <td>
                  <span
                    className={`pill ${
                      bill.status === "Paid" ? "pill--lime" : bill.status === "Due" ? "pill--sun" : "pill--orange"
                    }`}
                  >
                    {bill.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function TowersPage() {
  return (
    <>
      <div className="grid3">
        {towers.map((tower) => (
          <section className="tower" key={tower.name}>
            <div className="row row--between">
              <div className="row">
                <span className={`tile tile--sm ${tower.tone}`}>
                  <Icon name="building" size={17} />
                </span>
                <div>
                  <h2 className="bricolage" style={{ fontSize: 19 }}>
                    {tower.name}
                  </h2>
                  <p className="small muted">
                    {tower.occupied}/{tower.flats} occupied
                  </p>
                </div>
              </div>
              <span className={`pill ${tower.due > 4 ? "pill--orange" : "pill--lime"}`}>{tower.due} due</span>
            </div>
            <div className="flats">
              {Array.from({ length: 40 }, (_, index) => {
                const flat = `${tower.name.slice(-1)}-${101 + index}`;
                const state = index % 9 === 0 ? "flatdot--empty" : index % 5 === 0 ? "flatdot--due" : "flatdot--paid";
                return (
                  <span className={`flatdot ${state}`} key={flat}>
                    {flat}
                  </span>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Flat colours
        </h2>
        <div className="row" style={{ gap: 18, flexWrap: "wrap" }}>
          <span className="row small">
            <span className="flatdot flatdot--paid" style={{ width: 34 }} /> Paid
          </span>
          <span className="row small">
            <span className="flatdot flatdot--due" style={{ width: 34 }} /> Due
          </span>
          <span className="row small">
            <span className="flatdot flatdot--empty" style={{ width: 34 }} /> Vacant
          </span>
        </div>
      </section>
    </>
  );
}

function InvitesPage() {
  const invites = [
    { code: "GM-C402-9F2K", flat: "C-402", made: "12 Dec", used: "Not used", status: "Open" },
    { code: "GM-A804-1D7Q", flat: "A-804", made: "10 Dec", used: "Not used", status: "Open" },
    { code: "GM-B402-4X8M", flat: "B-402", made: "2 Nov", used: "4 Nov by Priya", status: "Used" },
    { code: "GM-A1103-8K3P", flat: "A-1103", made: "28 Oct", used: "30 Oct by Meera", status: "Expired" },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Invite codes</h2>
          <span className="small muted">One code for one flat</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Flat</th>
              <th>Made</th>
              <th>Used</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invites.map((invite) => (
              <tr key={invite.code}>
                <td>
                  <b>{invite.code}</b>
                </td>
                <td>{invite.flat}</td>
                <td>{invite.made}</td>
                <td>{invite.used}</td>
                <td>
                  <span
                    className={`pill ${
                      invite.status === "Open" ? "pill--lime" : invite.status === "Used" ? "pill--sky" : "pill--soft"
                    }`}
                  >
                    {invite.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card stack">
        <span className="tile tile--sun">
          <Icon name="ticket" size={20} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          How a resident joins
        </h2>
        <p className="muted small">
          You make a code for one flat. The resident enters the code, signs in, and waits. You approve
          the request. Only then do they see the society.
        </p>
        <button className="btn btn--block" type="button">
          Create an invite <Icon name="arrowUpRight" size={18} />
        </button>
      </section>
    </div>
  );
}

function RolesPage() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Committee roles</h2>
          <span className="small muted">5 roles</span>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {roles.map((role) => (
            <div className="listrow" key={role.name} style={{ padding: 14 }}>
              <span className={`pill ${role.tone}`}>{role.name}</span>
              <div className="grow">
                <p className="listrow__title">{role.people}</p>
                <p className="listrow__meta">{role.can}</p>
              </div>
              <button className="btn btn--outline btn--sm" type="button">
                Edit
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          What each role can do
        </h2>
        <p className="muted small">No role can read private chats. Money pages need the treasurer or president.</p>
        <table className="table">
          <thead>
            <tr>
              <th>Page</th>
              <th>President</th>
              <th>Treasurer</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Bills", "Edit", "Edit"],
              ["Residents", "Edit", "View"],
              ["Complaints", "Edit", "View"],
              ["Roles", "Edit", "No"],
            ].map((row) => (
              <tr key={row[0]}>
                <td>
                  <b>{row[0]}</b>
                </td>
                <td>{row[1]}</td>
                <td>{row[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function AnnouncementsPage() {
  const notices = [
    { title: "Water off tomorrow", body: "Tower B, 10 AM to 1 PM. The tank is cleaned.", when: "Today, 9:00", tone: "pill--sky" },
    { title: "December bills are out", body: "Pay before 31 Dec to avoid a late fee.", when: "Yesterday, 8:00", tone: "pill--lime" },
    { title: "Winter carnival", body: "Lawn, 19 Dec, 5 PM. Bring the children.", when: "16 Dec, 18:30", tone: "pill--lavender" },
    { title: "Lift service in Tower A", body: "Service on 15 Dec, 11 AM to 2 PM.", when: "14 Dec, 10:00", tone: "pill--sun" },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Sent notices</h2>
          <span className="small muted">Seen by 108 of 110</span>
        </div>
        <div className="list" style={{ paddingBottom: 8 }}>
          {notices.map((notice) => (
            <div className="listrow" key={notice.title} style={{ alignItems: "flex-start" }}>
              <span className={`tile tile--sm ${notice.tone.replace("pill", "tile")}`}>
                <Icon name="megaphone" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">{notice.title}</p>
                <p className="listrow__meta">{notice.body}</p>
              </div>
              <span className="listrow__end">{notice.when}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Write a notice
        </h2>
        <div className="auth__field">
          <input className="auth__input" placeholder="Title" />
        </div>
        <div className="auth__field" style={{ padding: 0 }}>
          <textarea
            className="auth__input"
            style={{ minHeight: 110, padding: "14px 16px", resize: "vertical" }}
            placeholder="What should every flat know?"
          />
        </div>
        <div className="filters">
          <span className="chip chip--on">All residents</span>
          <span className="chip">Tower A</span>
          <span className="chip">Owners</span>
        </div>
        <button className="btn btn--block" type="button">
          Send notice <Icon name="arrowUpRight" size={18} />
        </button>
      </section>
    </div>
  );
}

function EventsPage() {
  return (
    <>
      <div className="grid4">
        {events.map((event) => (
          <div className={`highlight ${event.tone}`} key={event.title}>
            <span className="pill">{event.date}</span>
            <h3>{event.title}</h3>
            <p>
              {event.place}, {event.time}
            </p>
            <p style={{ fontWeight: 700 }}>{event.going} going</p>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="panel__head">
          <h2>Event list</h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Place</th>
              <th>Going</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.title}>
                <td>
                  <b>{event.title}</b>
                </td>
                <td>
                  {event.date}, {event.time}
                </td>
                <td>{event.place}</td>
                <td>{event.going}</td>
                <td>
                  <span className="pill pill--lime">Open</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function WorkersPage() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Listed workers</h2>
          <span className="small muted">Visible to residents</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Work</th>
              <th>Phone</th>
              <th>Rating</th>
              <th>Jobs</th>
            </tr>
          </thead>
          <tbody>
            {workers.map((worker) => (
              <tr key={worker.name}>
                <td>
                  <b>{worker.name}</b>
                </td>
                <td>{worker.job}</td>
                <td>{worker.phone}</td>
                <td>{worker.rating}</td>
                <td>{worker.jobs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Only admins add workers
        </h2>
        <p className="muted small">
          Residents cannot list a worker. That keeps fake numbers and spam out of the directory.
        </p>
        <span className="pill pill--lime">5 verified workers</span>
        <button className="btn btn--outline btn--block" type="button">
          See removal requests
        </button>
      </section>
    </div>
  );
}

function DocumentsPage() {
  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Society files</h2>
        <span className="small muted">5 files · 16.1 MB</span>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>File</th>
            <th>Type</th>
            <th>Updated</th>
            <th>Who can see</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.name}>
              <td>
                <b>{doc.name}</b>
              </td>
              <td>{doc.type}</td>
              <td>{doc.updated}</td>
              <td>All residents</td>
              <td style={{ textAlign: "right" }}>
                <button className="iconbtn iconbtn--sm" type="button" aria-label={`Download ${doc.name}`}>
                  <Icon name="download" size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function VisitorsPage() {
  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Gate log</h2>
        <div className="filters">
          <span className="chip chip--on">Today</span>
          <span className="chip">This week</span>
        </div>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Visitor</th>
            <th>Flat</th>
            <th>Type</th>
            <th>In</th>
            <th>Out</th>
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
              <td>{visitor.out}</td>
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
  );
}

function SubscriptionPage() {
  return (
    <div className="grid2">
      <div className="stack">
        <section className="due">
          <span className="due__badge">
            <Icon name="check" size={14} /> Active
          </span>
          <p className="due__label">Green Meadows plan</p>
          <p className="due__amount">₹2,400</p>
          <p style={{ fontWeight: 700 }}>per month · renews 31 Dec 2026</p>
          <div className="due__actions">
            <button className="btn" type="button">
              Pay now <Icon name="arrowUpRight" size={18} />
            </button>
            <button className="btn btn--outline" type="button">
              Change plan
            </button>
          </div>
        </section>
        <section className="panel">
          <div className="panel__head">
            <h2>Invoices</h2>
          </div>
          <table className="table">
            <tbody>
              {[
                ["Nov 2026", "₹2,400", "Paid"],
                ["Oct 2026", "₹2,400", "Paid"],
                ["Sep 2026", "₹2,400", "Paid"],
                ["Aug 2026", "₹2,400", "Paid"],
              ].map((row) => (
                <tr key={row[0]}>
                  <td>
                    <b>{row[0]}</b>
                  </td>
                  <td>{row[1]}</td>
                  <td style={{ textAlign: "right" }}>
                    <span className="pill pill--lime">{row[2]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="stack">
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            What is included
          </h2>
          {["Every resident in the apartment", "Bills with Razorpay", "Complaints and notices", "Worker directory", "Email support"].map(
            (item) => (
              <div className="row" key={item}>
                <span className="tile tile--sm tile--lime">
                  <Icon name="check" size={15} />
                </span>
                <span>{item}</span>
              </div>
            ),
          )}
        </section>
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            Payment method
          </h2>
          <p className="muted small">Razorpay · UPI mandate · next charge 31 Dec</p>
          <button className="btn btn--outline btn--block" type="button">
            Update method
          </button>
        </section>
      </div>
    </div>
  );
}

function AuditPage() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Recent actions</h2>
          <span className="small muted">Last 7 days</span>
        </div>
        <div className="timeline" style={{ padding: "10px 4px" }}>
          {audit.map((item, index) => (
            <div className="timeline__item" key={item.action + item.at}>
              {index < audit.length - 1 ? <span className="timeline__line" /> : null}
              <span className="timeline__dot" style={{ background: index % 2 ? "#b7a5ff" : "#ff6a33" }} />
              <div className="grow">
                <p style={{ fontWeight: 700 }}>{item.action}</p>
                <p className="small muted">{item.detail}</p>
                <p className="small muted">
                  {item.who} · {item.at}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <span className="tile tile--sky">
          <Icon name="shield" size={20} />
        </span>
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Kept for 24 months
        </h2>
        <p className="muted small">
          Every approval, bill, role change and notice is recorded. People cannot edit the log.
        </p>
      </section>
    </div>
  );
}

function SettingsPage() {
  const rows = [
    { label: "Late fee after 10 days", value: "₹100", tone: "pill--soft" },
    { label: "Bill day", value: "1st of the month", tone: "pill--soft" },
    { label: "Auto-approve invited residents", value: "Off", tone: "pill--soft" },
    { label: "Resident can see other flats", value: "Off", tone: "pill--soft" },
    { label: "Show committee phone numbers", value: "On", tone: "pill--lime" },
  ];
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Society details</h2>
        </div>
        <div className="stack" style={{ paddingBottom: 12 }}>
          {[
            ["Society name", "Green Meadows"],
            ["City", "Pune"],
            ["Address", "Baner Road, Pune 411045"],
            ["Registration number", "MH/PUN/HSG/12345"],
            ["Contact email", "committee@greenmeadows.in"],
          ].map(([label, value]) => (
            <div className="auth__field" key={label}>
              <input className="auth__input" defaultValue={value} aria-label={label} />
            </div>
          ))}
        </div>
      </section>

      <div className="stack">
        <section className="panel">
          <div className="panel__head">
            <h2>Rules</h2>
          </div>
          <div className="list" style={{ paddingBottom: 8 }}>
            {rows.map((row) => (
              <div className="listrow" key={row.label}>
                <p className="listrow__title grow">{row.label}</p>
                <span className={`pill ${row.tone}`}>{row.value}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            One plan
          </h2>
          <p className="muted small">
            Parivaar has one plan per apartment. No add-ons and no per-resident fee.
          </p>
          <Link className="btn btn--outline btn--block" href="/admin/subscription">
            See subscription
          </Link>
        </section>
      </div>
    </div>
  );
}

function HelpPage() {
  return (
    <div className="grid2">
      <section className="panel">
        <div className="panel__head">
          <h2>Admin questions</h2>
        </div>
        <div className="stack" style={{ paddingBottom: 8 }}>
          {[
            ["How do I add a flat?", "Open Towers and flats, pick the tower, then Add flat."],
            ["How do I approve a resident?", "Open Residents. Pending requests sit on the right."],
            ["How do I change the bill amount?", "Open Maintenance bills and edit the charge heads before you publish."],
            ["Can I remove an admin?", "Yes. The president changes roles in Roles and permissions."],
          ].map(([q, a]) => (
            <div className="listrow" key={q} style={{ alignItems: "flex-start" }}>
              <span className="tile tile--sm tile--soft">
                <Icon name="help" size={17} />
              </span>
              <div>
                <p className="listrow__title">{q}</p>
                <p className="listrow__meta">{a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 className="bricolage" style={{ fontSize: 20 }}>
          Talk to us
        </h2>
        <p className="muted small">Monday to Saturday, 9 AM to 7 PM.</p>
        <a className="btn btn--block" href="mailto:help@parivaar.app">
          Email support
        </a>
        <a className="btn btn--outline btn--block" href="tel:+919876500000">
          Call support
        </a>
      </section>
    </div>
  );
}
