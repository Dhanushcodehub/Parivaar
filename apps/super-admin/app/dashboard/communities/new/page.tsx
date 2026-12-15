import Link from "next/link";

import { Icon } from "../../../../components/icons";

export default function CreateCommunityPage() {
  return (
    <>
      <div className="sa-pagehead">
        <div>
          <Link className="small muted" href="/dashboard/communities">
            ← All communities
          </Link>
          <h1 style={{ marginTop: 6 }}>Create community</h1>
          <p>Add the apartment, set the plan, then assign the first admin.</p>
        </div>
      </div>

      <div className="sa-grid2">
        <section className="panel" style={{ padding: 18 }}>
          <div className="stack">
            <div>
              <label className="sa-login__label" htmlFor="name">
                Community name
              </label>
              <div className="sa-login__field">
                <input id="name" className="sa-login__input" placeholder="Green Meadows" />
              </div>
            </div>
            <div className="row" style={{ alignItems: "flex-start" }}>
              <div className="grow">
                <label className="sa-login__label" htmlFor="city">
                  City
                </label>
                <div className="sa-login__field">
                  <input id="city" className="sa-login__input" placeholder="Pune" />
                </div>
              </div>
              <div className="grow">
                <label className="sa-login__label" htmlFor="flats">
                  Flats
                </label>
                <div className="sa-login__field">
                  <input id="flats" className="sa-login__input" type="number" placeholder="120" />
                </div>
              </div>
            </div>
            <div>
              <label className="sa-login__label" htmlFor="address">
                Address
              </label>
              <div className="sa-login__field">
                <input id="address" className="sa-login__input" placeholder="Baner Road, Pune 411045" />
              </div>
            </div>
            <div>
              <label className="sa-login__label" htmlFor="admin">
                First admin email
              </label>
              <div className="sa-login__field">
                <input id="admin" className="sa-login__input" type="email" placeholder="asha@greenmeadows.in" />
              </div>
            </div>
            <div>
              <p className="sa-login__label">Plan</p>
              <div className="filters">
                <span className="chip">Small</span>
                <span className="chip chip--on">Standard</span>
                <span className="chip">Large</span>
                <span className="chip">Trial</span>
              </div>
            </div>
            <button className="btn btn--block" type="button">
              Create community <Icon name="arrowUpRight" size={18} />
            </button>
          </div>
        </section>

        <div className="stack">
          <section className="card stack">
            <span className="tile tile--sun">
              <Icon name="building" size={20} />
            </span>
            <h2 style={{ fontSize: 20 }}>What happens next</h2>
            <ol style={{ margin: 0, paddingLeft: 18, color: "var(--muted)", fontSize: 13.5, display: "grid", gap: 8 }}>
              <li>The community appears on the platform.</li>
              <li>The first admin gets an invite by email.</li>
              <li>The admin adds towers, flats and residents.</li>
              <li>The trial starts. Billing starts after 30 days.</li>
            </ol>
          </section>
          <section className="card stack">
            <h2 style={{ fontSize: 20 }}>Privacy</h2>
            <p className="muted small">
              The platform team cannot read resident complaints or bills. Support access needs a ticket
              number and a written reason.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
