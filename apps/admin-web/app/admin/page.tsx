import Link from "next/link";

import { Icon } from "../../components/icons";
import { bills, complaints, residents, statusTone, weeklyCollection } from "../../lib/demo";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  const collected = 12;
  const due = bills.filter((bill) => bill.status !== "Paid").length;
  const open = complaints.filter((item) => !["Resolved", "Closed"].includes(item.status)).length;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Green Meadows</h1>
          <p>Pune · 3 towers · 120 flats · 110 residents</p>
        </div>
        <div className="pagehead__actions">
          <Link className="btn btn--outline btn--sm" href="/admin/announcements">
            <Icon name="megaphone" size={16} /> Send notice
          </Link>
          <Link className="btn btn--orange btn--sm" href="/admin/bills">
            <Icon name="receipt" size={16} /> Publish bills
          </Link>
        </div>
      </div>

      <div className="grid4">
        <div className="stat stat--ink">
          <span className="stat__value">₹51,000</span>
          <span className="stat__label">Collected this month</span>
        </div>
        <div className="stat stat--orange">
          <span className="stat__value">{due}</span>
          <span className="stat__label">Flats with dues</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">{open}</span>
          <span className="stat__label">Open complaints</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">110</span>
          <span className="stat__label">Approved residents</span>
        </div>
      </div>

      <div className="grid2">
        <div className="stack">
          <section className="panel">
            <div className="panel__head">
              <h2>Collection this week</h2>
              <span className="small muted">12 of 120 flats paid</span>
            </div>
            <div
              className="row"
              style={{ alignItems: "flex-end", gap: 10, height: 170, padding: "10px 4px 14px" }}
            >
              {weeklyCollection.map((day) => (
                <div
                  key={day.day}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 34,
                      height: `${day.value}%`,
                      minHeight: 12,
                      borderRadius: 999,
                      background: day.value > 80 ? "#ff6a33" : day.value > 60 ? "#b7a5ff" : "#e4dfd2",
                    }}
                  />
                  <span className="small muted">{day.day}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Complaints to move</h2>
              <Link className="small" href="/admin/complaints">
                Board
              </Link>
            </div>
            <div className="list" style={{ paddingBottom: 8 }}>
              {complaints.slice(0, 4).map((item) => (
                <Link className="listrow" href="/admin/complaints" key={item.id}>
                  <span className="tile tile--sm tile--lavender">
                    <Icon name="wrench" size={17} />
                  </span>
                  <div className="grow">
                    <p className="listrow__title">{item.title}</p>
                    <p className="listrow__meta">
                      {item.id} · {item.flat} · {item.assigned}
                    </p>
                  </div>
                  <span className={`pill ${statusTone[item.status]}`}>{item.status}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card stack">
            <h2 className="bricolage" style={{ fontSize: 20 }}>
              Waiting for you
            </h2>
            <Link className="listrow" href="/admin/invites" style={{ background: "#f5f2ea" }}>
              <span className="tile tile--sm tile--sun">
                <Icon name="ticket" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">2 invites unused</p>
                <p className="listrow__meta">C-402 and A-804</p>
              </div>
              <Icon name="chevronRight" size={18} />
            </Link>
            <Link className="listrow" href="/admin/residents" style={{ background: "#f5f2ea" }}>
              <span className="tile tile--sm tile--lime">
                <Icon name="users" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">1 resident needs approval</p>
                <p className="listrow__meta">Neha Verma · C-402</p>
              </div>
              <Icon name="chevronRight" size={18} />
            </Link>
            <Link className="listrow" href="/admin/subscription" style={{ background: "#f5f2ea" }}>
              <span className="tile tile--sm tile--lavender">
                <Icon name="wallet" size={17} />
              </span>
              <div className="grow">
                <p className="listrow__title">Subscription renews in 18 days</p>
                <p className="listrow__meta">₹2,400 per month · Razorpay</p>
              </div>
              <Icon name="chevronRight" size={18} />
            </Link>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Newest residents</h2>
              <Link className="small" href="/admin/residents">
                All
              </Link>
            </div>
            <div className="list" style={{ paddingBottom: 8 }}>
              {residents.slice(0, 4).map((person) => (
                <div className="listrow" key={person.flat + person.name}>
                  <span className="avatar" style={{ width: 38, height: 38, background: "#b7a5ff" }}>
                    {person.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="grow">
                    <p className="listrow__title">{person.name}</p>
                    <p className="listrow__meta">
                      {person.flat} · {person.role}
                    </p>
                  </div>
                  <span className={`pill ${person.status === "Pending" ? "pill--sun" : "pill--lime"}`}>
                    {person.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
