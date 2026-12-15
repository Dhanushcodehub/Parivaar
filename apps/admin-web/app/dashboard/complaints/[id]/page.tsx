import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "../../../../components/icons";
import { complaints, statusTone } from "../../../../lib/demo";

export const dynamic = "force-dynamic";

export default async function ComplaintDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const complaint = complaints.find((item) => item.id.toUpperCase() === id.toUpperCase());
  if (!complaint) notFound();

  const steps = [
    { title: "Submitted", who: "You", at: `${complaint.raised}, 09:12`, done: true },
    { title: "Under review", who: "Asha Rao (President)", at: `${complaint.raised}, 10:05`, done: true },
    { title: "Assigned", who: complaint.assigned, at: `${complaint.raised}, 11:20`, done: true },
    {
      title: complaint.status === "On hold" ? "On hold" : "In progress",
      who: complaint.note,
      at: "Today, 12:40",
      done: true,
    },
    { title: "Resolved", who: "Waiting for the worker", at: "Expected today", done: false },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <Link className="small muted" href="/dashboard/complaints">
            ← All complaints
          </Link>
          <h1 style={{ marginTop: 6 }}>{complaint.title}</h1>
          <p>
            {complaint.id} · {complaint.category} · {complaint.flat}
          </p>
        </div>
        <span className={`pill ${statusTone[complaint.status]}`}>{complaint.status}</span>
      </div>

      <div className="grid2">
        <div className="stack">
          <section className="panel">
            <div className="panel__head">
              <h2>Progress</h2>
              <span className="small muted">Updated today</span>
            </div>
            <div className="timeline" style={{ padding: "6px 4px 10px" }}>
              {steps.map((step, index) => (
                <div className="timeline__item" key={step.title}>
                  {index < steps.length - 1 ? <span className="timeline__line" /> : null}
                  <span
                    className="timeline__dot"
                    style={{ background: step.done ? "#ff6a33" : "#e4dfd2" }}
                  />
                  <div className="grow">
                    <p style={{ fontWeight: 700 }}>{step.title}</p>
                    <p className="small muted">
                      {step.who} · {step.at}
                    </p>
                  </div>
                  {step.done ? <Icon name="check" size={16} /> : null}
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>What you reported</h2>
            </div>
            <p style={{ fontSize: 14, paddingBottom: 12 }}>
              The sink pipe under the kitchen counter leaks when the tap runs. Water collects in the
              cabinet below. A bucket is under the pipe now.
            </p>
            <div className="grid3" style={{ paddingBottom: 10 }}>
              <div className="tile tile--lavender" style={{ width: "100%", height: 90, borderRadius: 18 }}>
                <Icon name="camera" size={24} />
              </div>
              <div className="tile tile--sky" style={{ width: "100%", height: 90, borderRadius: 18 }}>
                <Icon name="camera" size={24} />
              </div>
              <div className="tile tile--soft" style={{ width: "100%", height: 90, borderRadius: 18 }}>
                <Icon name="plus" size={24} />
              </div>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card stack">
            <h2 className="bricolage" style={{ fontSize: 20 }}>
              Who is on it
            </h2>
            <div className="row">
              <span className="avatar">R</span>
              <div>
                <p style={{ fontWeight: 700 }}>{complaint.assigned}</p>
                <p className="small muted">Assigned by the committee</p>
              </div>
            </div>
            <button className="btn btn--outline btn--block" type="button">
              <Icon name="phone" size={16} /> Call
            </button>
          </section>

          <section className="card stack">
            <h2 className="bricolage" style={{ fontSize: 20 }}>
              Need to add something?
            </h2>
            <p className="muted small">A photo or a note helps the worker arrive ready.</p>
            <button className="btn btn--block" type="button">
              Add a note
            </button>
            <button className="btn btn--outline btn--block" type="button">
              Reopen or escalate
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
