import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  authConfigured,
  createAccount,
  fetchApartments,
  messageOf,
  sendEmailCode,
  signInWithUsername,
  syncProfile,
  verifyEmailCode,
  type ApartmentOption,
} from "../auth";
import { Buildings, Icon } from "../icons";
import { useNav } from "../nav";
import { c, f } from "../theme";
import { Btn, IconButton, Pill, Screen, Scroll, T, Tile } from "../ui";

// Filled on the first screen, used on the next two.
const draft = {
  username: "",
  password: "",
  email: "",
  phone: "",
  apartmentId: "",
  apartmentName: "",
};

const sampleApartments: ApartmentOption[] = [
  { id: "", name: "Green Meadows", city: "Pune" },
  { id: "", name: "Lakeview Heights", city: "Bengaluru" },
  { id: "", name: "Sunrise Enclave", city: "Hyderabad" },
];

export function SplashScreen() {
  const nav = useNav();
  return (
    <Screen>
      <View style={styles.splash}>
        <View>
          <T variant="hero" style={{ letterSpacing: -2 }}>
            Parivaar
          </T>
          <T variant="h3" style={{ marginTop: 8 }}>
            Your society, sorted.
          </T>
        </View>

        <View style={{ alignItems: "center" }}>
          <Buildings width={300} height={240} />
        </View>

        <View style={{ gap: 20 }}>
          <T variant="title" style={{ letterSpacing: -1, fontSize: 30, lineHeight: 34 }}>
            Pay, report and join in.{"\n"}
            <T variant="title" color={c.orangeDeep} style={{ fontSize: 30, lineHeight: 34 }}>
              All in one place.
            </T>
          </T>
          <Btn label="Get started" icon="arrowUpRight" onPress={() => nav.go({ name: "signin" })} />
        </View>
      </View>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  keyboardType,
  autoCapitalize = "none",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secure?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad";
  autoCapitalize?: "none" | "words";
}) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      <View style={styles.input}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9A968C"
          secureTextEntry={secure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          style={styles.inputText}
        />
      </View>
    </View>
  );
}

function ErrorText({ text }: { text: string }) {
  if (!text) return null;
  return (
    <T variant="small" color="#A3271A" style={{ marginTop: 2 }}>
      {text}
    </T>
  );
}

export function SignInScreen() {
  const nav = useNav();
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const creating = mode === "create";

  async function submit(): Promise<void> {
    setError("");
    if (username.trim().length < 3) return setError("Enter a username with 3 or more letters.");
    if (password.length < 8) return setError("Use a password with 8 or more characters.");

    draft.username = username.trim().toLowerCase();
    draft.password = password;

    if (creating) {
      if (!authConfigured) {
        nav.go({ name: "onboarding" });
        return;
      }
      nav.go({ name: "onboarding" });
      return;
    }

    if (!authConfigured) {
      nav.tab({ name: "home" });
      return;
    }

    setBusy(true);
    try {
      await signInWithUsername(username, password);
      await syncProfile();
      nav.tab({ name: "home" });
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <Scroll bottomSpace={24} style={{ paddingHorizontal: 0, paddingTop: 0 }}>
          <View style={styles.loginHero}>
            <Buildings width={260} height={200} />
          </View>

          <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 12 }}>
            {!authConfigured ? (
              <Pill bg={c.sun} color={c.ink}>
                Demo mode · no server keys
              </Pill>
            ) : null}

            <T variant="title" style={{ letterSpacing: -1 }}>
              {creating ? "Create your account" : "Welcome home"}
            </T>
            <T variant="body" color={c.muted}>
              {creating
                ? "Pick a username and a password. Next, tell us your apartment."
                : "Sign in with your username and password."}
            </T>

            <View style={{ gap: 12, marginTop: 6 }}>
              <Field
                label="Username"
                value={username}
                onChangeText={setUsername}
                placeholder="priya.sharma"
              />
              <Field
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="8 or more characters"
                secure
              />
            </View>

            <ErrorText text={error} />

            <Btn
              label={busy ? "Please wait…" : creating ? "Continue" : "Sign in"}
              icon="arrowUpRight"
              onPress={() => void submit()}
              style={{ marginTop: 4 }}
            />

            <Pressable
              style={{ alignSelf: "center", padding: 8 }}
              onPress={() => {
                setError("");
                setMode(creating ? "signin" : "create");
              }}
            >
              <T variant="label" style={{ textDecorationLine: "underline" }}>
                {creating ? "I already have an account" : "New here? Create an account"}
              </T>
            </Pressable>

            {!creating ? (
              <Pressable style={{ alignSelf: "center", padding: 4 }}>
                <T variant="small" color={c.muted} style={{ textDecorationLine: "underline" }}>
                  Forgot password
                </T>
              </Pressable>
            ) : null}
          </View>
        </Scroll>

        <T variant="tiny" color={c.muted} center style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
          By continuing you accept the Terms and Privacy Policy.
        </T>
      </Screen>
    </KeyboardAvoidingView>
  );
}

export function OnboardingScreen() {
  const nav = useNav();
  const [list, setList] = useState<ApartmentOption[]>(sampleApartments);
  const [selected, setSelected] = useState(0);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    void fetchApartments().then((items) => {
      if (live && items.length > 0) {
        setList(items);
        setSelected(0);
      }
    });
    return () => {
      live = false;
    };
  }, []);

  async function submit(): Promise<void> {
    setError("");
    const apartment = list[selected];
    if (!apartment) return setError("Pick your apartment.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter a 10-digit phone number.");

    draft.email = email.trim().toLowerCase();
    draft.phone = phone.trim();
    draft.apartmentId = apartment.id;
    draft.apartmentName = apartment.name;

    if (!authConfigured) {
      nav.go({ name: "verify", email: draft.email });
      return;
    }

    if (!apartment.id) {
      return setError("The apartment list is not ready. Try again in a moment.");
    }

    setBusy(true);
    try {
      await createAccount({
        username: draft.username,
        password: draft.password,
        email: draft.email,
        phone: draft.phone,
        apartmentId: apartment.id,
        apartmentName: apartment.name,
      });
      await sendEmailCode(draft.email);
      nav.go({ name: "verify", email: draft.email });
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <View style={styles.appbarRow}>
          <IconButton name="chevronLeft" size={44} onPress={() => nav.back()} />
          <T variant="h2" style={{ flex: 1, textAlign: "center" }}>
            Your home
          </T>
          <View style={{ width: 44 }} />
        </View>

        <Scroll bottomSpace={20} style={{ flexGrow: 1 }}>
          <View style={{ paddingTop: 8 }}>
            <T variant="title" style={{ letterSpacing: -1 }}>
              Choose{"\n"}
              <T variant="title" color={c.orangeDeep}>
                your home.
              </T>
            </T>
            <T variant="body" color={c.muted} style={{ marginTop: 8 }}>
              You only see data for the apartment you pick.
            </T>
          </View>

          <View style={{ gap: 10, marginTop: 18 }}>
            {list.map((apartment, index) => {
              const on = selected === index;
              return (
                <Pressable
                  key={`${apartment.id}-${apartment.name}`}
                  onPress={() => setSelected(index)}
                  style={[styles.aptRow, { backgroundColor: on ? c.orange : c.white }]}
                >
                  <View style={styles.aptIcon}>
                    <Icon name="building" size={20} color={c.ink} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T variant="label">{apartment.name}</T>
                    <T variant="small" color={on ? "#3A1A0E" : c.muted}>
                      {apartment.city}
                    </T>
                  </View>
                  {on ? <Icon name="check" size={20} color={c.ink} /> : <Icon name="chevronRight" size={20} color={c.ink} />}
                </Pressable>
              );
            })}
          </View>

          <View style={{ gap: 12, marginTop: 22 }}>
            <T variant="h3">Contact details</T>
            <Field
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@gmail.com"
              keyboardType="email-address"
            />
            <Field
              label="Phone number (+91)"
              value={phone}
              onChangeText={setPhone}
              placeholder="98765 43210"
              keyboardType="phone-pad"
            />
            <T variant="small" color={c.muted}>
              We send a 6-digit code to the email address. The phone number stays private.
            </T>
          </View>

          <ErrorText text={error} />

          <View style={{ paddingTop: 22 }}>
            <Btn
              label={busy ? "Sending code…" : "Send email code"}
              icon="arrowUpRight"
              onPress={() => void submit()}
            />
          </View>
        </Scroll>
      </Screen>
    </KeyboardAvoidingView>
  );
}

export function VerifyScreen({ email }: { email: string }) {
  const nav = useNav();
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(24);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const digits = code.padEnd(6, " ").split("").slice(0, 6);

  async function verify(): Promise<void> {
    setError("");
    if (code.length !== 6) return setError("Enter all 6 digits.");

    if (!authConfigured) {
      nav.tab({ name: "home" });
      return;
    }

    setBusy(true);
    try {
      await verifyEmailCode(email, code);
      await syncProfile();
      nav.tab({ name: "home" });
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }

  async function resend(): Promise<void> {
    setError("");
    setSeconds(24);
    if (!authConfigured) return;
    try {
      await sendEmailCode(email);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }

  return (
    <Screen>
      <View style={styles.appbarRow}>
        <IconButton name="chevronLeft" size={44} onPress={() => nav.back()} />
        <T variant="h2" style={{ flex: 1, textAlign: "center" }}>
          Verify email
        </T>
        <View style={{ width: 44 }} />
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 14, flex: 1 }}>
        <Tile name="shield" bg={c.lime} size={72} radiusValue={24} iconSize={30} />
        <T variant="title" style={{ marginTop: 6, letterSpacing: -1 }}>
          Enter the{"\n"}6-digit code
        </T>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <T variant="small" color={c.muted}>
            Sent to {email}.
          </T>
          <Pressable onPress={() => nav.back()}>
            <T variant="small" style={{ textDecorationLine: "underline", fontFamily: f.bold }}>
              Change
            </T>
          </Pressable>
        </View>

        <Pressable style={styles.otpRow} onPress={() => inputRef.current?.focus()}>
          {digits.map((digit, index) => (
            <View key={index} style={[styles.otpBox, { backgroundColor: digit.trim() ? c.ink : c.white }]}>
              <T variant="h2" color={c.white}>
                {digit.trim()}
              </T>
            </View>
          ))}
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            style={styles.hiddenInput}
          />
        </Pressable>

        <ErrorText text={error} />

        <Pressable
          style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 }}
          onPress={() => (seconds > 0 ? undefined : void resend())}
        >
          <Icon name="clock" size={16} color={c.ink} />
          <T variant="small">
            {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, "0")}` : "Resend code"}
          </T>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, paddingBottom: 14, gap: 10 }}>
        <Btn
          label={busy ? "Checking…" : "Verify and continue"}
          icon="arrowUpRight"
          onPress={() => void verify()}
        />
        <T variant="tiny" color={c.muted}>
          After 5 wrong tries, sign-in pauses for 15 minutes.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 28,
    justifyContent: "space-between",
    gap: 24,
  },
  loginHero: {
    height: 230,
    backgroundColor: c.peach,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  input: {
    backgroundColor: c.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    minHeight: 52,
    justifyContent: "center",
  },
  inputText: {
    fontFamily: f.semi,
    fontSize: 15,
    color: c.ink,
    paddingVertical: 14,
  },
  appbarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  otpRow: { flexDirection: "row", gap: 7, position: "relative" },
  otpBox: {
    flex: 1,
    height: 58,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  hiddenInput: { position: "absolute", opacity: 0, width: 1, height: 1 },
  aptRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 22,
    padding: 14,
  },
  aptIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: c.white,
    alignItems: "center",
    justifyContent: "center",
  },
});
