import Link from "next/link";

import { Icon } from "../../components/icons";
import { requireUser } from "../../lib/guard";
import { complaints, notifications, statusTone } from "../../lib/demo";

export const dynamic = "force-dynamic";

const days = [
  { label: "Sun", date: "13", on: true },
  { label: "Mon", date: "14" },
  { label: "Tue", date: "15" },
  { label: "Wed", date: "16", dot: true },
  { label: "Sat", date: "19", dot: true },
  { label: "Sun", date: "20", dot: true },
];

const quick = [
  { label: "Complain", href: "/dashboard/complaints/new", icon: "wrench" as const, tone: "tile--sun" },
  { label: "Events", href: "/dashboard/events", icon: "calendar" as const, tone: "tile--lavender" },
  { label: "Workers", href: "/dashboard/workers", icon: "users" as const, tone: "tile--sky" },
  { label: "Documents", href: "/dashboard/documents", icon: "file" as const, tone: "tile--lime" },
];

export default async function ResidentHomePage() {
  const user = await requireUser();
  const nextDue = complaints.find((item) => item.status === "In progress");

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Your home, sorted.</h1>
          <p>Bills, complaints and the whole community in one place.</p>
        </div>
        <div className="pagehead__actions">
          <Link className="btn btn--outline btn--sm" href="/dashboard/bill">
            <Icon name="receipt" size={16} /> View bill
          </Link>
          <Link className="btn btn--orange btn--sm" href="/dashboard/complaints/new">
            <Icon name="plus" size={16} /> New complaint
          </Link>
        </div>
      </div>

      <div className="home">
        <div className="home__col">
          <section className="due">
            <span className="due__badge">
              <Icon name="clock" size={14} /> Due in 7 days
            </span>
            <p className="due__label">December maintenance</p>
            <p className="due__amount">₹4,250</p>
            <div className="due__actions">
              <Link className="btn" href="/dashboard/bill">
                Pay now <Icon name="arrowUpRight" size={18} />
              </Link>
              <Link className="btn btn--outline" href="/dashboard/payments">
                History
              </Link>
            </div>
            <div className="due__art" aria-hidden="true">
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="86" cy="26" r="22" fill="#b7a5ff" />
                <circle cx="42" cy="34" r="16" fill="#cdeb6c" />
                <circle cx="68" cy="52" r="26" fill="#f2a100" opacity="0.85" />
                <circle cx="98" cy="70" r="12" fill="#141414" opacity="0.25" />
              </svg>
            </div>
          </section>

          <div className="week" aria-label="This week">
            {days.map((day) => (
              <div key={day.date} className={`week__day${day.on ? " week__day--on" : ""}`}>
                <span>{day.label}</span>
                <b>{day.date}</b>
                {day.dot ? <span className="week__dot" /> : null}
              </div>
            ))}
          </div>

          <div className="quick">
            {quick.map((item) => (
              <Link className="quick__item" href={item.href} key={item.label}>
                <span className={`tile ${item.tone}`}>
                  <Icon name={item.icon} size={21} />
                </span>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="grid2" style={{ gap: 10 }}>
            <Link className="highlight highlight--lav" href="/dashboard/complaints">
              <span className="pill">In progress</span>
              <h3>{nextDue?.title ?? "Kitchen sink leak"}</h3>
              <p>{nextDue?.note ?? "Plumber today, 4 PM"}</p>
            </Link>
            <Link className="highlight highlight--lime" href="/dashboard/events">
              <span className="pill">19 Dec</span>
              <h3>Winter carnival</h3>
              <p>Lawn, 5 PM</p>
            </Link>
          </div>

          <Link className="notice" href="/dashboard/notifications">
            <span className="tile tile--sky">
              <Icon name="droplet" size={20} />
            </span>
            <div className="grow">
              <p className="notice__text">Water off tomorrow</p>
              <p className="notice__meta">Tower B, 10 AM to 1 PM</p>
            </div>
            <Icon className="notice__chev" name="chevronRight" size={18} />
          </Link>
        </div>

        <div className="home__col">
          <section className="profilecard">
            <span className="avatar" style={{ background: "#ffc45c", width: 54, height: 54 }}>
              {user.name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
            <div className="grow">
              <h2>{user.name}</h2>
              <p>+91 {user.whatsapp}</p>
              <p>{user.email}</p>
            </div>
            <Link className="btn btn--orange btn--sm" href="/dashboard/profile">
              Profile
            </Link>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Today at Green Meadows</h2>
              <Link className="small" href="/dashboard/notifications">
                See all
              </Link>
            </div>
            <div className="list" style={{ paddingBottom: 8 }}>
              {notifications.slice(0, 3).map((item) => (
                <Link className="listrow" href="/dashboard/notifications" key={item.title}>
                  <span className={`tile ${item.tone}`}>
                    <Icon name={item.icon} size={20} />
                  </span>
                  <div className="grow">
                    <p className="listrow__title">{item.title}</p>
                    <p className="listrow__meta">{item.text}</p>
                  </div>
                  <span className="listrow__end">{item.time}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>My flats</h2>
              <Link className="small" href="/dashboard/flats">
                Manage
              </Link>
            </div>
            <div className="stack" style={{ paddingBottom: 8 }}>
              <Link className="flatcard" style={{ background: "#ff6a33" }} href="/dashboard/flats">
                <span className="flatcard__label">Owner, self-occupied</span>
                <Icon className="flatcard__arrow" name="arrowUpRight" size={20} />
                <p className="flatcard__id">B-402</p>
                <p className="flatcard__meta">Green Meadows · Current</p>
                <p className="flatcard__meta">Floor 4 · 2 BHK · 1,180 sq ft</p>
              </Link>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Your open complaints</h2>
              <Link className="small" href="/dashboard/complaints">
                All
              </Link>
            </div>
            <div className="list" style={{ paddingBottom: 8 }}>
              {complaints.slice(0, 3).map((item) => (
                <Link className="listrow" href={`/dashboard/complaints/${item.id}`} key={item.id}>
                  <span className="tile tile--sm tile--orange">
                    <Icon name="wrench" size={17} />
                  </span>
                  <div className="grow">
                    <p className="listrow__title">{item.title}</p>
                    <p className="listrow__meta">
                      {item.id} · {item.flat}
                    </p>
                  </div>
                  <span className={`pill ${statusTone[item.status]}`}>{item.status}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
