"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Buildings } from "../../components/buildings";
import { Icon } from "../../components/icons";
import { LogoMark } from "../../components/logo";

type Mode = "signin" | "register";

type Fields = {
  name: string;
  password: string;
  apartmentId: string;
  email: string;
  whatsapp: string;
};

type Apartment = { id: string; name: string; city: string };

const EMPTY: Fields = { name: "", password: "", apartmentId: "", email: "", whatsapp: "" };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [apartmentsError, setApartmentsError] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "register") {
      setMode("register");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/apartments")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("failed"))))
      .then((data: { apartments: Apartment[] }) => {
        if (active) setApartments(data.apartments);
      })
      .catch(() => {
        if (active) setApartmentsError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function setField<K extends keyof Fields>(key: K, value: Fields[K]): void {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError(null);
  }

  function validateFields(fields: Fields, currentMode: Mode): Partial<Record<keyof Fields, string>> {
    const found: Partial<Record<keyof Fields, string>> = {};

    if (currentMode === "register" && fields.name.trim().length < 2) {
      found.name = "Enter your full name.";
    }
    if (currentMode === "register" && !fields.apartmentId) {
      found.apartmentId = "Select your apartment.";
    }
    if (currentMode === "register" && !/^[6-9]\d{9}$/.test(fields.whatsapp)) {
      found.whatsapp = "Enter a 10 digit WhatsApp number that starts with 6 to 9.";
    }
    if (!/^[^@\s]+@gmail\.com$/i.test(fields.email.trim())) {
      found.email = "Enter a Gmail address that ends with @gmail.com.";
    }
    if (currentMode === "register" && fields.password.length < 8) {
      found.password = "Use at least 8 characters.";
    }
    if (currentMode === "signin" && fields.password.length === 0) {
      found.password = "Enter your password.";
    }

    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const found = validateFields(values, mode);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setFormError(null);
    try {
      const body =
        mode === "register"
          ? {
              name: values.name.trim(),
              email: values.email.trim(),
              password: values.password,
              whatsapp: values.whatsapp,
              apartmentId: values.apartmentId,
            }
          : { email: values.email.trim(), password: values.password };

      const response = await fetch(`/api/v1/auth/${mode === "register" ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        let message = "Something went wrong. Try again.";
        try {
          const data = (await response.json()) as { message?: string | string[] };
          if (typeof data.message === "string") message = data.message;
        } catch {
          // keep the default message
        }
        setFormError(message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError("Cannot reach the server. Check that the API is running.");
    } finally {
      setBusy(false);
    }
  }

  function switchMode(next: Mode): void {
    setMode(next);
    setErrors({});
    setFormError(null);
  }

  return (
    <main className="auth">
      <aside className="auth__aside">
        <Link href="/" className="auth__brand">
          <LogoMark size={40} />
          <span>Parivaar</span>
        </Link>

        <div>
          <span className="pill pill--orange">For residents and committees</span>
          <h1 className="auth__headline">
            Come home to a <span>calmer</span> community.
          </h1>
          <ul className="auth__points">
            <li>Pay maintenance in one tap.</li>
            <li>Track every complaint to the end.</li>
            <li>Never miss a notice from the committee.</li>
          </ul>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            background: "#F5F2EA",
            borderRadius: 28,
            padding: 12,
          }}
        >
          <Buildings width={280} height={224} />
        </div>
        <p className="auth__foot">One account for your apartment, your bills and your neighbours.</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <Link href="/" className="row small muted mobileonly" style={{ marginBottom: 4 }}>
            ← Back to Parivaar
          </Link>

          <div className="auth__tabs" role="tablist" aria-label="Sign in or create account">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              className={`auth__tab${mode === "signin" ? " auth__tab--active" : ""}`}
              onClick={() => switchMode("signin")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth__tab${mode === "register" ? " auth__tab--active" : ""}`}
              onClick={() => switchMode("register")}
            >
              Create account
            </button>
          </div>

          <h2 className="auth__title">{mode === "signin" ? "Welcome home" : "Join your apartment"}</h2>
          <p className="auth__subtitle">
            {mode === "signin"
              ? "Use the Gmail address and password of your Parivaar account."
              : "Tell us who you are and where you live."}
          </p>

          <form className="auth__form" onSubmit={handleSubmit} noValidate>
            {mode === "register" ? (
              <>
                <div>
                  <label className="auth__label" htmlFor="name">
                    Full name
                  </label>
                  <div className="auth__field">
                    <input
                      id="name"
                      className="auth__input"
                      type="text"
                      autoComplete="name"
                      placeholder="Priya Sharma"
                      value={values.name}
                      onChange={(event) => setField("name", event.target.value)}
                    />
                  </div>
                  {errors.name ? (
                    <p className="auth__error" role="alert">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div className="auth__row">
                  <div>
                    <label className="auth__label" htmlFor="apartment">
                      Apartment
                    </label>
                    <div className="auth__field">
                      <select
                        id="apartment"
                        className="auth__input auth__select"
                        value={values.apartmentId}
                        onChange={(event) => setField("apartmentId", event.target.value)}
                      >
                        <option value="">
                          {apartmentsError ? "Cannot load apartments" : "Select your apartment"}
                        </option>
                        {apartments.map((apartment) => (
                          <option key={apartment.id} value={apartment.id}>
                            {apartment.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.apartmentId ? (
                      <p className="auth__error" role="alert">
                        {errors.apartmentId}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="auth__label" htmlFor="whatsapp">
                      WhatsApp number
                    </label>
                    <div className="auth__field">
                      <span className="auth__prefix">+91</span>
                      <input
                        id="whatsapp"
                        className="auth__input"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        placeholder="98765 43210"
                        value={values.whatsapp}
                        onChange={(event) =>
                          setField("whatsapp", event.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                      />
                    </div>
                    {errors.whatsapp ? (
                      <p className="auth__error" role="alert">
                        {errors.whatsapp}
                      </p>
                    ) : null}
                  </div>
                </div>
              </>
            ) : null}

            <div>
              <label className="auth__label" htmlFor="email">
                Gmail address
              </label>
              <div className="auth__field">
                <input
                  id="email"
                  className="auth__input"
                  type="email"
                  autoComplete="email"
                  placeholder="priya@gmail.com"
                  value={values.email}
                  onChange={(event) => setField("email", event.target.value)}
                />
              </div>
              {errors.email ? (
                <p className="auth__error" role="alert">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div>
              <label className="auth__label" htmlFor="password">
                Password
              </label>
              <div className="auth__field">
                <input
                  id="password"
                  className="auth__input"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
                  value={values.password}
                  onChange={(event) => setField("password", event.target.value)}
                />
                <button
                  className="auth__toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password ? (
                <p className="auth__error" role="alert">
                  {errors.password}
                </p>
              ) : null}
            </div>

            {formError ? (
              <p className="auth__formError" role="alert">
                {formError}
              </p>
            ) : null}

            <button className="btn btn--block auth__submit" type="submit" disabled={busy}>
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
              {!busy ? <Icon name="arrowUpRight" size={18} /> : null}
            </button>
          </form>

          <p className="auth__switch">
            {mode === "signin" ? "New to Parivaar? " : "Already have an account? "}
            <button type="button" onClick={() => switchMode(mode === "signin" ? "register" : "signin")}>
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>

          <p className="auth__note">
            By continuing you accept the Terms and Privacy Policy. Demo: asha@gmail.com · parivaar123
          </p>
        </div>
      </section>
    </main>
  );
}
