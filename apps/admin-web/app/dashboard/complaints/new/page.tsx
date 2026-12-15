"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Icon } from "../../../../components/icons";

const categories = ["Plumbing", "Electrical", "Lift", "Security", "Parking", "Housekeeping", "Other"];

export default function NewComplaintPage() {
  const [sent, setSent] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Plumbing");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSent(true);
  }

  return (
    <>
      <div className="pagehead">
        <div>
          <Link className="small muted" href="/dashboard/complaints">
            ← All complaints
          </Link>
          <h1 style={{ marginTop: 6 }}>Raise a complaint</h1>
          <p>The committee sees it at once. You get an update at every step.</p>
        </div>
      </div>

      {sent ? (
        <section className="empty" style={{ background: "#fff" }}>
          <span className="empty__icon" style={{ background: "#cdeb6c" }}>
            <Icon name="check" size={26} />
          </span>
          <h2 className="bricolage" style={{ fontSize: 24 }}>
            Complaint sent
          </h2>
          <p className="muted small">
            {title || "Your complaint"} is now with the committee. You will get an update on WhatsApp.
          </p>
          <div className="row" style={{ marginTop: 8 }}>
            <Link className="btn" href="/dashboard/complaints">
              See my complaints
            </Link>
            <button className="btn btn--outline" type="button" onClick={() => setSent(false)}>
              Raise another
            </button>
          </div>
        </section>
      ) : (
        <form className="grid2" onSubmit={handleSubmit}>
          <section className="panel" style={{ padding: 18 }}>
            <div className="stack">
              <div>
                <label className="auth__label" htmlFor="title">
                  What is the problem?
                </label>
                <div className="auth__field">
                  <input
                    id="title"
                    className="auth__input"
                    placeholder="Kitchen sink leak"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <p className="auth__label">Category</p>
                <div className="filters">
                  {categories.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`chip${category === item ? " chip--on" : ""}`}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="auth__label" htmlFor="detail">
                  Add detail
                </label>
                <div className="auth__field" style={{ padding: 0, borderRadius: 18 }}>
                  <textarea
                    id="detail"
                    className="auth__input"
                    style={{ minHeight: 120, padding: "14px 16px", resize: "vertical" }}
                    placeholder="Water collects under the kitchen counter when the tap runs."
                  />
                </div>
              </div>

              <div>
                <p className="auth__label">Photo</p>
                <div className="grid3">
                  {["tile--lavender", "tile--sky"].map((tone) => (
                    <button
                      type="button"
                      key={tone}
                      className={`tile ${tone}`}
                      style={{ width: "100%", height: 84, borderRadius: 18 }}
                      aria-label="Add a photo"
                    >
                      <Icon name="camera" size={22} />
                    </button>
                  ))}
                  <button
                    type="button"
                    className="tile"
                    style={{ width: "100%", height: 84, borderRadius: 18 }}
                    aria-label="Add another photo"
                  >
                    <Icon name="plus" size={22} />
                  </button>
                </div>
              </div>

              <button className="btn btn--block" type="submit">
                Send complaint <Icon name="arrowUpRight" size={18} />
              </button>
            </div>
          </section>

          <div className="stack">
            <section className="card stack">
              <h2 className="bricolage" style={{ fontSize: 20 }}>
                Your flat
              </h2>
              <span className="pill pill--sun">B-402 · Green Meadows</span>
              <p className="muted small">The committee replies to this flat only.</p>
            </section>
            <section className="card stack">
              <h2 className="bricolage" style={{ fontSize: 20 }}>
                How fast
              </h2>
              <p className="muted small">
                Plumbing and electrical: same day. Lift and security: within 4 hours. Other problems:
                within 2 days.
              </p>
            </section>
          </div>
        </form>
      )}
    </>
  );
}
