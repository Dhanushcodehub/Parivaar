import Link from "next/link";

import { Buildings } from "../components/buildings";
import { Icon } from "../components/icons";
import { Logo } from "../components/logo";

const features = [
  {
    title: "Complaints",
    text: "Raise a problem, add a photo, and follow it until the committee closes it.",
    icon: "wrench" as const,
    tone: "tile--orange",
  },
  {
    title: "Maintenance bills",
    text: "See the monthly bill, pay with Razorpay and keep every receipt.",
    icon: "receipt" as const,
    tone: "tile--lavender",
  },
  {
    title: "Announcements",
    text: "One notice reaches every flat. No WhatsApp group to scroll.",
    icon: "megaphone" as const,
    tone: "tile--sun",
  },
  {
    title: "Events",
    text: "Festivals, meetings and clean-up drives, with a simple RSVP.",
    icon: "calendar" as const,
    tone: "tile--sky",
  },
  {
    title: "Workers",
    text: "Find the plumber or electrician your committee has checked.",
    icon: "star" as const,
    tone: "tile--lime",
  },
  {
    title: "Documents",
    text: "Bylaws, minutes and audit reports stay easy to find.",
    icon: "file" as const,
    tone: "tile--lavender",
  },
];

const steps = [
  { step: "01", title: "Create your account", text: "Use your name, Gmail and WhatsApp number." },
  { step: "02", title: "Pick your apartment", text: "Choose the community where you live." },
  { step: "03", title: "Start using it", text: "The committee sees you the moment you join." },
];

export default function LandingPage() {
  return (
    <main className="site">
      <header className="nav">
        <Logo size={38} />
        <nav className="nav__links" aria-label="Main">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#admin">For committees</a>
        </nav>
        <div className="nav__actions">
          <Link className="btn btn--outline btn--sm" href="/login">
            Sign in
          </Link>
          <Link className="btn btn--sm" href="/login?mode=register">
            Get started
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <span className="pill pill--orange">Built for Indian apartment communities</span>
          <h1 className="hero__title">
            Your society,
            <br />
            <span className="hero__accent">sorted.</span>
          </h1>
          <p className="hero__lead">
            Pay, report and join in. Complaints, bills, notices and committee work for your apartment.
            No lost messages, no paper registers.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--lg" href="/login?mode=register">
              Get started <Icon name="arrowUpRight" size={20} />
            </Link>
          </div>
          <p className="hero__note">Free for residents. Set up in under two minutes.</p>
        </div>

        <div className="hero__preview">
          <div className="preview">
            <div className="preview__top">
              <div className="row">
                <span className="preview__avatar">PS</span>
                <div>
                  <p className="preview__name">Namaste, Priya</p>
                  <p className="preview__eyebrow">Green Meadows · B-402</p>
                </div>
              </div>
              <span className="tile tile--sm tile--ink">
                <Icon name="bell" size={17} />
              </span>
            </div>
            <div className="preview__card">
              <span className="pill">Due in 7 days</span>
              <p className="preview__label">December maintenance</p>
              <p className="preview__value" style={{ fontSize: 34 }}>
                ₹4,250
              </p>
              <div>
                <span className="btn btn--sm">Pay now</span>
              </div>
            </div>
            <div className="quick">
              {[
                { label: "Complain", icon: "wrench" as const, tone: "tile--sun" },
                { label: "Events", icon: "calendar" as const, tone: "tile--lavender" },
                { label: "Workers", icon: "users" as const, tone: "tile--sky" },
                { label: "Files", icon: "file" as const, tone: "tile--lime" },
              ].map((item) => (
                <div className="quick__item" key={item.label}>
                  <span className={`tile ${item.tone}`}>
                    <Icon name={item.icon} size={20} />
                  </span>
                  {item.label}
                </div>
              ))}
            </div>
            <div className="preview__row">
              <span className="preview__chip" style={{ background: "#CDEB6C" }} />
              <div className="grow">
                <p className="preview__rowTitle">Winter carnival</p>
                <p className="preview__rowText">Lawn, 5 PM · 19 Dec</p>
              </div>
              <Icon name="chevronRight" size={18} />
            </div>
            <div className="preview__cta">
              <div>
                <p className="preview__ctaTitle">Water off tomorrow</p>
                <p className="preview__ctaText">Tower B, 10 AM to 1 PM</p>
              </div>
              <span className="preview__ctaButton">›</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <p className="section__eyebrow">Everything in one app</p>
        <h2 className="section__title">Your building, without the noise</h2>
        <div className="grid">
          {features.map((feature) => (
            <article className="feature" key={feature.title}>
              <span className={`tile ${feature.tone}`}>
                <Icon name={feature.icon} size={21} />
              </span>
              <h3 className="feature__title">{feature.title}</h3>
              <p className="feature__text">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="how">
        <p className="section__eyebrow">How it works</p>
        <h2 className="section__title">Live in three steps</h2>
        <div className="steps">
          {steps.map((item) => (
            <article className="step" key={item.step}>
              <span className="step__number">{item.step}</span>
              <h3 className="feature__title">{item.title}</h3>
              <p className="feature__text">{item.text}</p>
            </article>
          ))}
        </div>

        <div className="banner" id="admin">
          <div>
            <h3 className="banner__title">Run the whole society from one place.</h3>
            <p className="banner__text">
              Approve residents, publish bills, assign complaints and keep the audit trail.
            </p>
          </div>
          <Link className="btn btn--orange btn--lg" href="/login?mode=register">
            Create an account <Icon name="arrowUpRight" size={20} />
          </Link>
        </div>
      </section>

      <section className="section split">
        <div>
          <p className="section__eyebrow">Parivaar for committees</p>
          <h2 className="section__title" style={{ marginBottom: 12 }}>
            One plan. Every flat.
          </h2>
          <p className="hero__lead" style={{ marginBottom: 18 }}>
            ₹2,400 per apartment, per month. Bills with Razorpay, complaints, notices, workers and
            documents. No per-resident fee.
          </p>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <span className="pill pill--lime">Invite and approve</span>
            <span className="pill pill--sky">Charges per flat</span>
            <span className="pill pill--lavender">Private by apartment</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Buildings width={360} height={288} />
        </div>
      </section>

      <footer className="footer">
        <Logo size={32} />
        <p className="footer__text">© {new Date().getFullYear()} Parivaar. Made for apartment communities.</p>
      </footer>
    </main>
  );
}
