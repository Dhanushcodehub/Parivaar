import Link from "next/link";

import { Icon } from "../../components/icons";

const communities = [
  { name: "Green Meadows", city: "Pune", flats: 120, residents: 110, plan: "Active", tone: "pill--lime" },
  { name: "Lakeview Heights", city: "Bengaluru", flats: 240, residents: 214, plan: "Active", tone: "pill--lime" },
  { name: "Sunrise Enclave", city: "Hyderabad", flats: 96, residents: 81, plan: "Trial", tone: "pill--sun" },
  { name: "Palm Grove", city: "Chennai", flats: 60, residents: 57, plan: "Active", tone: "pill--lime" },
  { name: "River Walk", city: "Ahmedabad", flats: 150, residents: 0, plan: "Setup", tone: "pill--sky" },
];

const alerts = [
  { title: "2 payments failed", text: "Green Meadows · Razorpay mandate", tone: "tile--orange" },
  { title: "Support ticket from Lakeview", text: "Admin cannot publish bills", tone: "tile--lavender" },
  { title: "2 communities on trial end this week", text: "Sunrise Enclave, River Walk", tone: "tile--sun" },
];

const chart = [42, 55, 48, 62, 70, 66, 78, 84, 80, 92, 96, 104];

export default function PlatformOverviewPage() {
  return (
    <>
      <div className="sa-pagehead">
        <div>
          <h1>Platform overview</h1>
          <p>42 communities · 8,240 residents · 126 admins</p>
        </div>
        <div className="sa-pagehead__actions">
          <Link className="btn btn--outline btn--sm" href="/dashboard/reports">
            <Icon name="download" size={16} /> Export
          </Link>
          <Link className="btn btn--orange btn--sm" href="/dashboard/communities/new">
            <Icon name="plus" size={16} /> Create community
          </Link>
        </div>
      </div>

      <div className="sa-stats">
        <div className="stat stat--ink">
          <span className="stat__value">₹1,00,800</span>
          <span className="stat__label">Monthly recurring revenue</span>
        </div>
        <div className="stat stat--orange">
          <span className="stat__value">42</span>
          <span className="stat__label">Active communities</span>
        </div>
        <div className="stat stat--lav">
          <span className="stat__value">8,240</span>
          <span className="stat__label">Residents</span>
        </div>
        <div className="stat stat--lime">
          <span className="stat__value">98.4%</span>
          <span className="stat__label">Bills paid on time</span>
        </div>
      </div>

      <div className="sa-grid2">
        <div className="stack">
          <section className="panel">
            <div className="panel__head">
              <h2>Growth this year</h2>
              <span className="small muted">Communities</span>
            </div>
            <div className="row" style={{ alignItems: "flex-end", gap: 7, height: 160, padding: "8px 4px 14px" }}>
              {chart.map((value, index) => (
                <div key={index} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                  <div
                    style={{
                      height: value * 1.3,
                      borderRadius: 999,
                      background: index === chart.length - 1 ? "#ff6a33" : index > 8 ? "#b7a5ff" : "#e4dfd2",
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Communities</h2>
              <Link className="small" href="/dashboard/communities">
                See all
              </Link>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Community</th>
                  <th>Flats</th>
                  <th>Residents</th>
                  <th>Plan</th>
                </tr>
              </thead>
              <tbody>
                {communities.map((community) => (
                  <tr key={community.name}>
                    <td>
                      <b>{community.name}</b>
                      <div className="small muted">{community.city}</div>
                    </td>
                    <td>{community.flats}</td>
                    <td>{community.residents}</td>
                    <td>
                      <span className={`pill ${community.tone}`}>{community.plan}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className="stack">
          <section className="card stack">
            <h2 style={{ fontSize: 20 }}>Needs attention</h2>
            {alerts.map((alert) => (
              <div className="listrow listrow--soft" key={alert.title}>
                <span className={`tile tile--sm ${alert.tone}`}>
                  <Icon name="shield" size={17} />
                </span>
                <div className="grow">
                  <p className="listrow__title">{alert.title}</p>
                  <p className="listrow__meta">{alert.text}</p>
                </div>
              </div>
            ))}
            <Link className="btn btn--outline btn--block" href="/dashboard/support">
              Open support queue
            </Link>
          </section>

          <section className="card stack">
            <h2 style={{ fontSize: 20 }}>Platform health</h2>
            {[
              ["API uptime", "99.98%", "pill--lime"],
              ["Payment success", "97.2%", "pill--sun"],
              ["New complaints today", "146", "pill--sky"],
              ["Delayed jobs", "0", "pill--lime"],
            ].map((row) => (
              <div className="row row--between" key={row[0]}>
                <span>{row[0]}</span>
                <span className={`pill ${row[2]}`}>{row[1]}</span>
              </div>
            ))}
            <Link className="btn btn--outline btn--block" href="/dashboard/monitor">
              Open monitor
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
