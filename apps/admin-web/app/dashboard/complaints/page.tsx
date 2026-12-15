import Link from "next/link";

import { Icon } from "../../../components/icons";
import { complaints, statusTone } from "../../../lib/demo";

export const dynamic = "force-dynamic";

const statuses = [
  "All",
  "Submitted",
  "Under review",
  "Assigned",
  "In progress",
  "On hold",
  "Resolved",
  "Closed",
  "Reopened",
];

export default function ComplaintsPage() {
  const open = complaints.filter((item) => item.status !== "Resolved" && item.status !== "Closed").length;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Complaints</h1>
          <p>{open} open. Follow every problem until the committee closes it.</p>
        </div>
        <Link className="btn btn--orange btn--sm" href="/dashboard/complaints/new">
          <Icon name="plus" size={16} /> Raise a complaint
        </Link>
      </div>

      <div className="grid4">
        <div className="stat stat--lav">
          <span className="stat__value">{complaints.length}</span>
          <span className="stat__label">Total this month</span>
        </div>
        <div className="stat stat--orange">
          <span className="stat__value">{open}</span>
          <span className="stat__label">Open now</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">{complaints.filter((c) => c.status === "Resolved").length}</span>
          <span className="stat__label">Resolved</span>
        </div>
        <div className="stat stat--sky">
          <span className="stat__value">6h</span>
          <span className="stat__label">Average reply</span>
        </div>
      </div>

      <div className="filters">
        {statuses.map((status, index) => (
          <span className={`chip${index === 0 ? " chip--on" : ""}`} key={status}>
            {status}
          </span>
        ))}
      </div>

      <div className="grid2">
        <section className="panel">
          <div className="panel__head">
            <h2>Your complaints</h2>
            <span className="small muted">B-402</span>
          </div>
          <div className="list" style={{ paddingBottom: 10 }}>
            {complaints.map((item) => (
              <Link className="listrow" href={`/dashboard/complaints/${item.id}`} key={item.id}>
                <span className="tile tile--sm tile--orange">
                  <Icon name="wrench" size={17} />
                </span>
                <div className="grow">
                  <p className="listrow__title">{item.title}</p>
                  <p className="listrow__meta">
                    {item.id} · {item.category} · {item.raised}
                  </p>
                </div>
                <span className={`pill ${statusTone[item.status]}`}>{item.status}</span>
                <Icon name="chevronRight" size={18} />
              </Link>
            ))}
          </div>
        </section>

        <section className="card stack">
          <h2 className="bricolage" style={{ fontSize: 20 }}>
            How complaints move
          </h2>
          <p className="muted small">
            A complaint is never lost. Each step is stamped with a time and a name.
          </p>
          <div className="filters">
            {["Submitted", "Under review", "Assigned", "In progress", "Resolved"].map((status) => (
              <span className={`pill ${statusTone[status as keyof typeof statusTone]}`} key={status}>
                {status}
              </span>
            ))}
          </div>
          <p className="muted small">
            On hold needs a reason. Reopened starts the clock again. Closed is final.
          </p>
        </section>
      </div>
    </>
  );
}
