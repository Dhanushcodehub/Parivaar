import { useState } from "react";
import { Pressable, View } from "react-native";

import {
  superAdmins,
  superApartments,
  superAudit,
  superCollection,
  superPlans,
  superSubscriptions,
  superTickets,
  superUsers,
  superWorkers,
} from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, IconButton, ListRow, Pill, Screen, Scroll, Stat, T, Tile } from "../ui";

function SuperBar({ title }: { title: string }) {
  const nav = useNav();
  return (
    <AppBar
      title={title}
      onBack={() => nav.back()}
      right={<IconButton name="grid" size={40} onPress={() => nav.go({ name: "superMore" })} />}
    />
  );
}

export function SuperLoginScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.ink, borderRadius: 28, padding: 22, gap: 8 }}>
          <Tile name="shield" bg={c.lime} size={56} />
          <T variant="title" color={c.white} style={{ marginTop: 8 }}>
            Parivaar Super Admin
          </T>
          <T variant="small" color="#CFC9BA">
            Platform control for every community.
          </T>
        </View>
        <View style={{ gap: 12, marginTop: 18 }}>
          <Field label="Work email" value="" onChangeText={() => undefined} placeholder="name@parivaar.app" keyboardType="email-address" />
          <Field label="Password" value="" onChangeText={() => undefined} placeholder="Password" />
          <Field label="Authenticator code" value="" onChangeText={() => undefined} placeholder="6-digit code" keyboardType="number-pad" />
          <Btn label="Sign in" icon="arrowUpRight" onPress={() => nav.tab({ name: "superOverview" })} />
          <T variant="small" color={c.muted}>
            Sign-ins and actions are recorded. You cannot read private apartment data without a logged request.
          </T>
        </View>
      </Scroll>
    </Screen>
  );
}

export function SuperOverviewScreen() {
  const nav = useNav();
  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 }}>
        <View style={{ gap: 2 }}>
          <T variant="h1">Platform</T>
          <T variant="small" color={c.muted}>
            Super Admin
          </T>
        </View>
        <IconButton name="grid" bg={c.ink} color={c.white} onPress={() => nav.go({ name: "superMore" })} />
      </View>
      <Scroll>
        <View style={{ backgroundColor: c.ink, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small" color="#CFC9BA">
            Monthly active users
          </T>
          <T variant="title" color={c.white} style={{ fontSize: 40, letterSpacing: -1 }}>
            11,240
          </T>
          <T variant="small" color={c.lime}>
            Up 6% on November
          </T>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="48" label="Communities · 6 on trial" tone={c.sky} />
          <Stat value="96.8%" label="Payment success" tone={c.lime} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="12" label="Open tickets · 2 high" tone={c.sun} />
          <Stat value="93%" label="Admin retention, 90 days" tone={c.lavender} />
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Onboarding
        </T>
        <View style={{ gap: 8 }}>
          <ListRow icon="building" bg={c.sun} title="Lakeview Heights" meta="Inviting residents · 2 Dec" onPress={() => nav.go({ name: "superApartments" })} />
          <ListRow icon="building" bg={c.peach} title="Palm Court" meta="Admin has not signed in" onPress={() => nav.go({ name: "superApartments" })} />
        </View>

        <View style={{ marginTop: 14, gap: 10 }}>
          <Btn label="Create a community" icon="plus" onPress={() => nav.go({ name: "superCreateCommunity" })} />
          <Btn label="Open a support ticket" variant="outline" onPress={() => nav.go({ name: "superSupport" })} />
        </View>
      </Scroll>
    </Screen>
  );
}

export function SuperApartmentsScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  const list = superApartments.filter((a) => filter === "All" || a.status === filter);
  return (
    <Screen>
      <SuperBar title="Apartments" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["All", "Active", "Trial", "Onboarding"]} value={filter} onChange={setFilter} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {list.map((a) => (
            <ListRow
              key={a.name}
              icon="building"
              bg={a.status === "Active" ? c.lime : a.status === "Trial" ? c.sun : c.sky}
              title={a.name}
              meta={a.meta}
              right={
                <Pill bg={a.status === "Due" ? c.orange : c.line} color={a.status === "Due" ? c.white : c.ink}>
                  {a.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Btn label="Create community" icon="plus" style={{ marginTop: 12 }} onPress={() => nav.go({ name: "superCreateCommunity" })} />
      </Scroll>
    </Screen>
  );
}

export function SuperCreateCommunityScreen() {
  const [created, setCreated] = useState(false);
  return (
    <Screen>
      <SuperBar title="New community" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 12 }}>
          <Field label="Name" value="Palm Court" onChangeText={() => undefined} />
          <Field label="Address" value="Banjara Hills" onChangeText={() => undefined} />
          <Field label="City" value="Hyderabad" onChangeText={() => undefined} />
          <Field label="Plan" value="Trial" onChangeText={() => undefined} />
          <Field label="Admin mobile number" value="98765 43210" onChangeText={() => undefined} keyboardType="phone-pad" />
          <T variant="small" color={c.muted}>
            The admin gets an invite by SMS and sets up towers and flats.
          </T>
          <Btn
            label={created ? "Community created" : "Create and invite admin"}
            icon={created ? "check" : undefined}
            onPress={() => setCreated(true)}
          />
          <T variant="small" color={c.muted}>
            Creation is recorded in the audit log.
          </T>
        </View>
      </Scroll>
    </Screen>
  );
}

export function SuperAdminsScreen() {
  const [resent, setResent] = useState("");
  return (
    <Screen>
      <SuperBar title="Admins" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {superAdmins.map((a) => (
            <ListRow
              key={a.name}
              avatar={a.initials}
              bg={a.tone}
              title={a.name}
              meta={a.meta}
              right={
                <Pill bg={a.status === "Invited" ? c.sun : c.lime} color={c.ink}>
                  {a.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Card style={{ marginTop: 14, gap: 8 }}>
          <T variant="label">Harish Gupta</T>
          <T variant="small" color={c.muted}>
            Invite sent 10 Dec · Palm Court
          </T>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Btn
              label={resent === "Harish" ? "Invite re-sent" : "Resend invite"}
              variant="outline"
              style={{ flex: 1, minHeight: 40 }}
              onPress={() => setResent("Harish")}
            />
            <Btn label="Suspend" variant="outline" style={{ flex: 1, minHeight: 40 }} />
          </View>
        </Card>
        <Btn label="Invite administrator" icon="plus" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function SuperUsersScreen() {
  const nav = useNav();
  const [requested, setRequested] = useState(false);
  return (
    <Screen>
      <SuperBar title="Users" />
      <Scroll bottomSpace={24}>
        <Card bg={c.sun} style={{ gap: 6 }}>
          <T variant="label">Private apartment data is hidden</T>
          <T variant="small">
            Ask for 30-minute access with a reason. The apartment admin is told and the access is logged.
          </T>
          <Btn
            label={requested ? "Access requested" : "Request access"}
            variant="outline"
            style={{ marginTop: 4, minHeight: 42 }}
            onPress={() => setRequested(true)}
          />
        </Card>
        <View style={{ gap: 8, marginTop: 14 }}>
          {superUsers.map((u) => (
            <ListRow
              key={u.name}
              avatar={u.name.replace(/[^A-Z]/g, "").slice(0, 2) || "U"}
              bg={u.status === "Locked" ? c.line : c.sky}
              title={u.name}
              meta={u.meta}
              right={
                u.status === "Locked" ? (
                  <Btn label="Unlock" style={{ minHeight: 34, paddingHorizontal: 12 }} />
                ) : (
                  <Pill bg={c.lime} color={c.ink}>
                    Active
                  </Pill>
                )
              }
            />
          ))}
        </View>
        <Btn label="Workers oversight" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.go({ name: "superWorkers" })} />
      </Scroll>
    </Screen>
  );
}

export function SuperPlansScreen() {
  const nav = useNav();
  return (
    <Screen>
      <SuperBar title="Subscriptions" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {superPlans.map((p) => (
            <Card key={p.name} style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <T variant="h3">{p.name}</T>
                <T variant="label">{p.price}</T>
              </View>
              <T variant="small" color={c.muted}>
                {p.meta}
              </T>
            </Card>
          ))}
        </View>
        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Renewals
        </T>
        <View style={{ gap: 8 }}>
          {superSubscriptions.map((s) => (
            <ListRow
              key={s.name}
              icon="receipt"
              bg={s.status === "Active" ? c.lime : s.status === "Trial" ? c.sun : c.orange}
              title={s.name}
              meta={s.meta}
              right={
                <Pill bg={c.line} color={c.ink}>
                  {s.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Btn label="New plan" icon="plus" style={{ marginTop: 12 }} />
        <Btn label="Support tickets" variant="outline" style={{ marginTop: 10 }} onPress={() => nav.go({ name: "superSupport" })} />
      </Scroll>
    </Screen>
  );
}

export function SuperSupportScreen() {
  const [ticket, setTicket] = useState(superTickets[0]?.id ?? "");
  const [sent, setSent] = useState(false);
  return (
    <Screen>
      <SuperBar title="Support" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["Open 12", "High 2", "Mine"]} value="Open 12" onChange={() => undefined} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {superTickets.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                setTicket(t.id);
                setSent(false);
              }}
              style={{
                backgroundColor: ticket === t.id ? c.orange : c.white,
                borderRadius: 20,
                padding: 14,
                gap: 3,
              }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T variant="label">
                  {t.id} · {t.tag}
                </T>
                <T variant="tiny">{t.meta.includes("·") ? t.meta.split("·")[1] : ""}</T>
              </View>
              <T variant="label">{t.title}</T>
              <T variant="small" color={ticket === t.id ? "#3A1A0E" : c.muted}>
                {t.meta.split("·")[0]}
              </T>
            </Pressable>
          ))}
        </View>

        <Card style={{ marginTop: 12, gap: 8 }}>
          <T variant="label">{ticket} · {superTickets.find((t) => t.id === ticket)?.title}</T>
          <T variant="small" color={c.muted}>
            Resident paid by UPI but the invoice still shows unpaid.
          </T>
          <Field label="Reply" value="We are checking with the gateway. Please do not pay again." onChangeText={() => undefined} multiline />
          <Btn label={sent ? "Reply sent" : "Send reply"} icon={sent ? "check" : undefined} onPress={() => setSent(true)} />
        </Card>
      </Scroll>
    </Screen>
  );
}

export function SuperWorkersScreen() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <Screen>
      <SuperBar title="Workers oversight" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="623" label="Active listings" tone={c.sky} />
          <Stat value="5" label="Reports open" tone={c.orange} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="214" label="Shared with all" tone={c.lime} />
          <Stat value="31" label="Consent pending" tone={c.sun} />
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {superWorkers.map((w) => (
            <ListRow
              key={w.name}
              icon="user"
              bg={c.lavender}
              title={w.name}
              meta={w.meta}
              right={
                <Btn
                  label={done.includes(w.name) ? "Done" : w.action}
                  variant="outline"
                  style={{ minHeight: 34, paddingHorizontal: 12 }}
                  onPress={() => setDone((p) => [...p, w.name])}
                />
              }
            />
          ))}
        </View>
      </Scroll>
    </Screen>
  );
}

export function SuperReportsScreen() {
  const max = Math.max(...superCollection.map((x) => x.value));
  return (
    <Screen>
      <SuperBar title="Platform reports" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="74%" label="Residents onboarded" tone={c.lime} />
          <Stat value="61%" label="Bills paid online" tone={c.sun} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="93%" label="Admin retention" tone={c.sky} />
          <Stat value="4.3 / 5" label="Satisfaction" tone={c.lavender} />
        </View>
        <Card style={{ marginTop: 14, gap: 10 }}>
          <T variant="h3">Active users by month</T>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10, height: 120 }}>
            {superCollection.map((x) => (
              <View key={x.month} style={{ flex: 1, alignItems: "center", gap: 4 }}>
                <T variant="tiny">{x.value >= 1000 ? `${(x.value / 1000).toFixed(1)}k` : x.value}</T>
                <View style={{ width: "70%", height: (x.value / max) * 80, borderRadius: 8, backgroundColor: x.month === "Dec" ? c.lime : c.ink }} />
                <T variant="tiny" color={c.muted}>
                  {x.month}
                </T>
              </View>
            ))}
          </View>
        </Card>
        <Card style={{ marginTop: 12, gap: 8 }}>
          <T variant="h3">Usage this month</T>
          {[
            ["Complaints raised", "1,812"],
            ["Announcements", "402"],
            ["Event registrations", "2,977"],
            ["Support requests", "96"],
          ].map(([k, v]) => (
            <View key={k} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                {k}
              </T>
              <T variant="label">{v}</T>
            </View>
          ))}
        </Card>
        <Btn label="Export CSV" variant="outline" icon="download" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function SuperAuditScreen() {
  return (
    <Screen>
      <SuperBar title="Audit logs" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {superAudit.map((a) => (
            <Card key={a.action} style={{ gap: 3 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T variant="label">{a.action}</T>
                <T variant="small" color={c.muted}>
                  {a.time}
                </T>
              </View>
              <T variant="small" color={c.muted}>
                {a.meta}
              </T>
            </Card>
          ))}
        </View>
        <T variant="small" color={c.muted} center style={{ marginTop: 12 }}>
          Entries cannot be edited or deleted.
        </T>
        <Btn label="Export" variant="outline" icon="download" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function SuperSettingsScreen() {
  const [saved, setSaved] = useState(false);
  return (
    <Screen>
      <SuperBar title="Global settings" />
      <Scroll bottomSpace={24}>
        <T variant="h3" style={{ marginBottom: 8 }}>
          Platform
        </T>
        <View style={{ gap: 12 }}>
          <Field label="Default country" value="India" onChangeText={() => undefined} />
          <Field label="Default language" value="English" onChangeText={() => undefined} />
          <Field label="Payment gateway" value="Razorpay" onChangeText={() => undefined} />
        </View>
        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Security and privacy
        </T>
        <View style={{ gap: 12 }}>
          <Field label="OTP attempts before pause" value="5" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Session length (days)" value="30" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Support access limit (minutes)" value="30" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Data retention (days)" value="365" onChangeText={() => undefined} keyboardType="number-pad" />
        </View>
        <Btn label={saved ? "Settings saved" : "Save settings"} icon={saved ? "check" : undefined} style={{ marginTop: 14 }} onPress={() => setSaved(true)} />
      </Scroll>
    </Screen>
  );
}

const superMore: { label: string; icon: "building" | "users" | "user" | "receipt" | "ticket" | "chart" | "file" | "settings"; to: "superApartments" | "superAdmins" | "superUsers" | "superPlans" | "superSupport" | "superWorkers" | "superReports" | "superAudit" | "superSettings" }[] = [
  { label: "Apartments", icon: "building", to: "superApartments" },
  { label: "Admins", icon: "user", to: "superAdmins" },
  { label: "Users", icon: "users", to: "superUsers" },
  { label: "Plans", icon: "receipt", to: "superPlans" },
  { label: "Support", icon: "ticket", to: "superSupport" },
  { label: "Workers", icon: "user", to: "superWorkers" },
  { label: "Reports", icon: "chart", to: "superReports" },
  { label: "Audit log", icon: "file", to: "superAudit" },
  { label: "Settings", icon: "settings", to: "superSettings" },
];

export function SuperMoreScreen() {
  const nav = useNav();
  return (
    <Screen>
      <SuperBar title="More" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {superMore.map((m) => (
            <ListRow
              key={m.label}
              icon={m.icon}
              bg={c.white}
              title={m.label}
              onPress={() => nav.go({ name: m.to })}
              right={<Icon name="chevronRight" size={18} color={c.muted} />}
            />
          ))}
        </View>
        <Btn label="Log out" variant="outline" icon="logout" style={{ marginTop: 12 }} onPress={() => nav.tab({ name: "home" })} />
      </Scroll>
    </Screen>
  );
}
