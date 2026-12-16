import { useState } from "react";
import { Pressable, View } from "react-native";

import {
  adminBookings,
  adminCommittee,
  adminComplaints,
  adminDocuments,
  adminEventsList,
  adminFlats,
  adminInvoices,
  adminLostFound,
  adminPayments,
  adminReports,
  adminResidents,
  adminRoles,
  adminStaff,
  adminTowers,
  adminVendors,
  adminWorkers,
  parcelQueue,
  permissionList,
} from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, IconButton, ListRow, Pill, Screen, Scroll, Stat, T, Tile } from "../ui";

function AdminBar({ title }: { title: string }) {
  const nav = useNav();
  return (
    <AppBar
      title={title}
      onBack={() => nav.back()}
      right={<IconButton name="grid" size={40} onPress={() => nav.go({ name: "adminMore" })} />}
    />
  );
}

export function AdminLoginScreen() {
  const nav = useNav();
  const [phone, setPhone] = useState("");
  return (
    <Screen>
      <AppBar title="" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.ink, borderRadius: 28, padding: 22, gap: 8 }}>
          <Tile name="shield" bg={c.orange} size={56} />
          <T variant="title" color={c.white} style={{ marginTop: 8 }}>
            Parivaar Admin
          </T>
          <T variant="small" color="#CFC9BA">
            For committee members, admins and facility staff.
          </T>
        </View>
        <View style={{ marginTop: 18, gap: 12 }}>
          <Field
            label="Mobile number (+91)"
            value={phone}
            onChangeText={setPhone}
            placeholder="98765 43210"
            keyboardType="phone-pad"
          />
          <Btn label="Send OTP" icon="arrowUpRight" onPress={() => nav.tab({ name: "adminOverview" })} />
          <T variant="small" color={c.muted}>
            Your role decides which tools you see.
          </T>
          <T variant="small" color={c.muted}>
            Every sensitive action is recorded in the audit log.
          </T>
        </View>
      </Scroll>
    </Screen>
  );
}

export function AdminOverviewScreen() {
  const nav = useNav();
  const actions: { label: string; icon: "megaphone" | "receipt" | "plus" | "calendar"; to: "adminAnnounce" | "adminBilling" | "adminInvite" | "adminEvents" }[] = [
    { label: "Announce", icon: "megaphone", to: "adminAnnounce" },
    { label: "Invoice", icon: "receipt", to: "adminBilling" },
    { label: "Add resident", icon: "plus", to: "adminInvite" },
    { label: "Event", icon: "calendar", to: "adminEvents" },
  ];
  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="user" bg={c.sun} size={46} />
          <View style={{ gap: 2 }}>
            <T variant="h2" style={{ fontSize: 20 }}>
              Namaste, Neha
            </T>
            <T variant="small" color={c.muted}>
              Green Meadows · Secretary
            </T>
          </View>
        </View>
        <IconButton name="grid" bg={c.ink} color={c.white} onPress={() => nav.go({ name: "adminMore" })} />
      </View>

      <Scroll>
        <View style={{ backgroundColor: c.lime, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small">December collection</T>
          <T variant="title" style={{ fontSize: 40, letterSpacing: -1 }}>
            68%
          </T>
          <T variant="small">₹6.9L of ₹10.2L · due 20 Dec</T>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="17" label="Open complaints · 3 high" />
          <Stat value="9" label="Join requests · oldest 3 days" tone={c.sun} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="4" label="Pending at bank · ₹17,000" tone={c.sky} />
          <Stat value="11" label="Parcels waiting · 3 over 2 days" tone={c.lavender} />
        </View>

        <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
          {actions.map((a) => (
            <Pressable
              key={a.label}
              onPress={() => nav.go({ name: a.to })}
              style={{ flex: 1, alignItems: "center", gap: 6 }}
            >
              <View style={{ width: "100%", backgroundColor: c.white, borderRadius: 18, paddingVertical: 12, alignItems: "center" }}>
                <Tile name={a.icon} bg={c.soft} size={40} />
              </View>
              <T variant="tiny">{a.label}</T>
            </Pressable>
          ))}
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Needs attention
        </T>
        <View style={{ gap: 8 }}>
          <ListRow
            icon="wrench"
            bg={c.sun}
            title="CMP-1038 not assigned"
            meta="Corridor light · 3 days"
            onPress={() => nav.go({ name: "adminComplaint", id: "CMP-1038" })}
            right={<Icon name="chevronRight" size={18} color={c.muted} />}
          />
          <ListRow
            icon="ticket"
            bg={c.lavender}
            title="Lift 2 service due 16 Dec"
            meta="AMC vendor"
          />
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Upcoming events
        </T>
        <View style={{ gap: 8 }}>
          <ListRow icon="calendar" bg={c.lime} title="Winter carnival" meta="19 Dec · 62/100" onPress={() => nav.go({ name: "adminEvents" })} />
          <ListRow icon="calendar" bg={c.sky} title="General meeting" meta="20 Dec" />
          <ListRow icon="calendar" bg={c.sun} title="Sports day" meta="27 Dec · 40/60" />
        </View>
      </Scroll>
    </Screen>
  );
}

export function AdminComplaintsScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  const list = adminComplaints.filter((item) => {
    if (filter === "All") return true;
    if (filter === "High") return item.priority === "High";
    if (filter === "Unassigned") return item.assigned === "Unassigned";
    return true;
  });
  return (
    <Screen>
      <AdminBar title="Complaints" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["All 17", "High 3", "Unassigned 4", "Mine"]} value={filter === "All" ? "All 17" : filter === "High" ? "High 3" : filter === "Unassigned" ? "Unassigned 4" : "Mine"} onChange={(v) => setFilter(v.split(" ")[0] ?? "All")} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {list.map((item) => (
            <ListRow
              key={item.id}
              icon="wrench"
              bg={item.priority === "High" ? c.orange : c.white}
              title={item.title}
              meta={`${item.id.replace("CMP-", "")} · ${item.place} · ${item.date}`}
              onPress={() => nav.go({ name: "adminComplaint", id: item.id })}
              right={<Pill bg={c.ink}>{item.priority}</Pill>}
            />
          ))}
        </View>
      </Scroll>
    </Screen>
  );
}

export function AdminComplaintScreen({ id }: { id: string }) {
  const nav = useNav();
  const item = adminComplaints.find((x) => x.id === id) ?? adminComplaints[0]!;
  const [status, setStatus] = useState(item.status);
  const [priority, setPriority] = useState(item.priority);
  const [note, setNote] = useState(item.note);
  const [saved, setSaved] = useState(false);
  return (
    <Screen>
      <AdminBar title={item.id} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 6 }}>
          <T variant="title" style={{ fontSize: 30, letterSpacing: -0.6 }}>
            {item.title}
          </T>
          <T variant="small" color={c.muted}>
            {item.place} · {item.date} · 2 photos
          </T>
        </View>
        <Card style={{ marginTop: 12, gap: 10 }}>
          <T variant="label">Assign to</T>
          <T variant="body" color={c.muted}>
            Suresh Patil, plumber
          </T>
          <T variant="label">Priority</T>
          <Chips items={["Low", "Medium", "High"]} value={priority} onChange={setPriority} />
          <T variant="label">Status</T>
          <Chips items={["Under review", "Assigned", "In progress", "Resolved", "Closed"]} value={status} onChange={setStatus} />
          <Field label="Internal note (hidden from resident)" value={note} onChangeText={setNote} placeholder="Washer to be replaced." multiline />
          <T variant="small" color={c.muted}>
            SLA 4h left
          </T>
          <Btn
            label={saved ? "Complaint updated" : "Update complaint"}
            icon={saved ? "check" : undefined}
            onPress={() => setSaved(true)}
          />
        </Card>
        <Card bg={c.soft} style={{ marginTop: 10 }}>
          <T variant="small" color={c.muted}>
            Residents cannot see the internal note. They see the status and the assigned worker.
          </T>
        </Card>
      </Scroll>
    </Screen>
  );
}

export function AdminResidentsScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  const list = adminResidents.filter((r) => {
    if (filter === "All") return true;
    if (filter === "Pending") return r.status === "Review" || r.status === "Invited";
    if (filter === "Owners") return r.meta.includes("Owner");
    return r.meta.includes("Tenant");
  });
  return (
    <Screen>
      <AdminBar title="Residents" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["All", "Pending", "Owners", "Tenants"]} value={filter} onChange={setFilter} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {list.map((r) => (
            <ListRow
              key={r.name}
              avatar={r.initials}
              bg={r.tone}
              title={`${r.name} · ${r.meta}`}
              meta={r.phone}
              right={
                r.status === "Review" ? (
                  <Btn label="Review" style={{ minHeight: 36, paddingHorizontal: 14 }} onPress={() => nav.go({ name: "adminApprove" })} />
                ) : (
                  <Pill bg={r.status === "Active" ? c.lime : c.line} color={c.ink}>
                    {r.status}
                  </Pill>
                )
              }
            />
          ))}
        </View>
        <Btn label="Invite resident" icon="plus" style={{ marginTop: 14 }} onPress={() => nav.go({ name: "adminInvite" })} />
      </Scroll>
    </Screen>
  );
}

export function AdminApproveScreen() {
  const nav = useNav();
  const [done, setDone] = useState<"" | "approved" | "rejected">("");
  return (
    <Screen>
      <AdminBar title="Join request" />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Tile name="user" bg={c.sun} size={54} />
            <View style={{ flex: 1 }}>
              <T variant="h2">Sana Das</T>
              <T variant="small" color={c.muted}>
                Wants to join as tenant
              </T>
            </View>
          </View>
          <T variant="label">Flat</T>
          <T variant="small" color={c.muted}>
            A-402 · Owner: K. Mehta · 2 BHK
          </T>
          <T variant="label">Documents</T>
          <T variant="small" color={c.muted}>
            Rental agreement · uploaded
          </T>
          <T variant="label">Mobile verified</T>
          <T variant="small" color={c.muted}>
            98••• ••778 · OTP checked
          </T>
        </Card>
        {done ? (
          <Card bg={done === "approved" ? c.lime : c.peach} style={{ marginTop: 12, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name={done === "approved" ? "check" : "x"} size={18} color={c.ink} />
            <T variant="label">{done === "approved" ? "Member approved" : "Request rejected"}</T>
          </Card>
        ) : (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
            <Btn label="Reject" variant="outline" style={{ flex: 1 }} onPress={() => setDone("rejected")} />
            <Btn label="Approve" style={{ flex: 1 }} onPress={() => setDone("approved")} />
          </View>
        )}
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Approving gives access to this apartment only.
        </T>
        <Btn label="Back to residents" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.back()} />
      </Scroll>
    </Screen>
  );
}

export function AdminTowersScreen() {
  const nav = useNav();
  const [tower, setTower] = useState("Tower A");
  const [floor, setFloor] = useState("Floor 4");
  return (
    <Screen>
      <AdminBar title="Towers and flats" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {adminTowers.map((t) => (
            <Pressable key={t.name} onPress={() => setTower(t.name)} style={{ backgroundColor: tower === t.name ? c.orange : c.white, borderRadius: 20, padding: 14 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T variant="h3">{t.name}</T>
                <T variant="small">{t.occupied}</T>
              </View>
              <T variant="small" color={tower === t.name ? "#3A1A0E" : c.muted}>
                {t.detail}
              </T>
            </Pressable>
          ))}
        </View>
        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          {tower} · {floor}
        </T>
        <View style={{ marginBottom: 10 }}>
          <Chips items={["Floor 1", "Floor 4", "Floor 8"]} value={floor} onChange={setFloor} />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {adminFlats.map((f) => (
            <View key={f.id} style={{ width: "47%", backgroundColor: c.white, borderRadius: 16, padding: 12 }}>
              <T variant="label">{f.id}</T>
              <T variant="small" color={c.muted}>
                {f.state}
              </T>
            </View>
          ))}
        </View>
        <Btn label="Import flats from CSV" variant="outline" icon="download" style={{ marginTop: 14 }} />
        <Btn label="Invite residents" style={{ marginTop: 10 }} onPress={() => nav.go({ name: "adminInvite" })} />
      </Scroll>
    </Screen>
  );
}

export function AdminInviteScreen() {
  const nav = useNav();
  const [sent, setSent] = useState(false);
  return (
    <Screen>
      <AdminBar title="Invite" />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.ink, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small" color="#CFC9BA">
            Invitation code
          </T>
          <T variant="title" color={c.white} style={{ fontSize: 38, letterSpacing: 2 }}>
            GMR-7K2Q
          </T>
          <T variant="small" color="#CFC9BA">
            Residents still need your approval
          </T>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Btn label="Copy" variant="orange" style={{ flex: 1, minHeight: 42 }} />
            <Btn label="Share" variant="outline" style={{ flex: 1, minHeight: 42 }} />
          </View>
        </View>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Invite by mobile
        </T>
        <View style={{ gap: 12 }}>
          <Field label="Mobile number" value="" onChangeText={() => undefined} placeholder="98765 43210" keyboardType="phone-pad" />
          <Field label="Flat" value="B-505" onChangeText={() => undefined} />
          <Field label="Relation" value="Tenant" onChangeText={() => undefined} />
          <Btn label={sent ? "Invite sent" : "Send invite"} icon={sent ? "check" : undefined} onPress={() => setSent(true)} />
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Removing a member ends access to this apartment only.
        </T>
        <Btn label="Back to residents" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.go({ name: "adminResidents" })} />
      </Scroll>
    </Screen>
  );
}

export function AdminBillingScreen() {
  const nav = useNav();
  const [generated, setGenerated] = useState(false);
  return (
    <Screen>
      <AdminBar title="Billing" />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 12 }}>
          <T variant="h3">New billing run</T>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field label="Period" value="Jan 2027" onChangeText={() => undefined} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Due date" value="20 Jan" onChangeText={() => undefined} />
            </View>
          </View>
          <T variant="label">Calculate by</T>
          <Chips items={["Per flat", "Per sq ft", "Custom rule"]} value="Per flat" onChange={() => undefined} />
          <T variant="label">Line items</T>
          <View style={{ gap: 6 }}>
            {[
              ["Maintenance", "₹3,500"],
              ["Water", "₹450"],
              ["Sinking fund", "₹300"],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T variant="body" color={c.muted}>
                  {k}
                </T>
                <T variant="label">{v}</T>
              </View>
            ))}
          </View>
          <Field label="Late fee after due date (₹)" value="240" onChangeText={() => undefined} keyboardType="number-pad" />
          <T variant="small" color={c.muted}>
            240 invoices · ₹10.2L · Residents are notified on publish
          </T>
          <Btn
            label={generated ? "Invoices generated" : "Generate invoices"}
            icon={generated ? "check" : undefined}
            onPress={() => setGenerated(true)}
          />
        </Card>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Invoices
        </T>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
          <Stat value="₹3.3L" label="Outstanding" tone={c.orange} />
          <Stat value="68%" label="Collected · 62 flats unpaid" tone={c.white} />
        </View>
        <View style={{ gap: 8 }}>
          {adminInvoices.map((inv) => (
            <ListRow
              key={inv.id}
              icon="receipt"
              bg={c.soft}
              title={`${inv.flat} · ${inv.amount}`}
              meta={`${inv.id} · ${inv.due}`}
              right={
                <Pill bg={inv.status === "Paid" ? c.lime : inv.status === "Overdue" ? c.orange : c.line} color={inv.status === "Overdue" ? c.white : c.ink}>
                  {inv.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Btn label="Payments and reconciliation" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.go({ name: "adminPayments" })} />
      </Scroll>
    </Screen>
  );
}

export function AdminPaymentsScreen() {
  const [done, setDone] = useState(false);
  return (
    <Screen>
      <AdminBar title="Payments" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="₹6.9L" label="Verified" tone={c.lime} />
          <Stat value="4" label="Pending" tone={c.sun} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="7" label="Failed" tone={c.peach} />
          <Stat value="1" label="Refunds" tone={c.sky} />
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {adminPayments.map((p) => (
            <ListRow
              key={p.id}
              icon="wallet"
              bg={p.status === "Posted" ? c.lime : c.soft}
              title={`${p.id} · ${p.amount}`}
              meta={p.meta}
              right={
                <Pill bg={p.status === "Failed" ? c.orange : c.line} color={p.status === "Failed" ? c.white : c.ink}>
                  {p.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Btn
          label={done ? "Marked for reconciliation" : "Reconcile selected"}
          icon={done ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setDone(true)}
        />
        <Card bg={c.soft} style={{ marginTop: 10 }}>
          <T variant="small" color={c.muted}>
            A repeated gateway message for the same payment is ignored. No double entries.
          </T>
        </Card>
      </Scroll>
    </Screen>
  );
}

export function AdminAnnounceScreen() {
  const [title, setTitle] = useState("Water supply off tomorrow");
  const [message, setMessage] = useState("10 AM to 1 PM for tank cleaning. Please store water tonight.");
  const [audience, setAudience] = useState("Tower B");
  const [sent, setSent] = useState(false);
  return (
    <Screen>
      <AdminBar title="Announcement" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 12 }}>
          <Field label="Title" value={title} onChangeText={setTitle} />
          <Field label="Message" value={message} onChangeText={setMessage} multiline />
          <T variant="label">Audience</T>
          <Chips items={["Everyone", "Tower B", "Tower A", "Tower C"]} value={audience} onChange={setAudience} />
          <T variant="label">Send by</T>
          <Card style={{ gap: 4 }}>
            <T variant="label">Push and in-app</T>
            <T variant="small" color={c.muted}>
              Always on
            </T>
          </Card>
          <Card style={{ gap: 4 }}>
            <T variant="label">SMS and email</T>
            <T variant="small" color={c.muted}>
              If configured
            </T>
          </Card>
          <Btn
            label={sent ? "Published to 80 flats" : "Publish to 80 flats"}
            icon={sent ? "check" : undefined}
            onPress={() => setSent(true)}
          />
        </View>
        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Past announcements
        </T>
        <View style={{ gap: 8 }}>
          <ListRow icon="megaphone" bg={c.sky} title="Lift maintenance" meta="10 Dec · 82% read" />
          <ListRow icon="megaphone" bg={c.lime} title="Annual general meeting" meta="6 Dec · 74% read" />
          <ListRow icon="megaphone" bg={c.sun} title="Visitor entry rule" meta="1 Dec · 91% read" />
        </View>
      </Scroll>
    </Screen>
  );
}

export function AdminEventsScreen() {
  const nav = useNav();
  const [created, setCreated] = useState(false);
  return (
    <Screen>
      <AdminBar title="Events" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {adminEventsList.map((e) => (
            <Card key={e.title} style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <T variant="label">
                  {e.date} · {e.title}
                </T>
                <Pill bg={e.status === "Full" ? c.orange : c.lime} color={e.status === "Full" ? c.white : c.ink}>
                  {e.status}
                </Pill>
              </View>
              <T variant="small" color={c.muted}>
                {e.meta}
              </T>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                <Btn label="Manage" variant="outline" style={{ flex: 1, minHeight: 38 }} />
                <Btn label="Registrations" style={{ flex: 1, minHeight: 38 }} />
              </View>
            </Card>
          ))}
        </View>
        <Btn
          label={created ? "Event draft saved" : "Create event"}
          icon={created ? "check" : "plus"}
          style={{ marginTop: 12 }}
          onPress={() => setCreated(true)}
        />
        <View style={{ gap: 10, marginTop: 14 }}>
          <Field label="Title" value="Winter carnival" onChangeText={() => undefined} />
          <Field label="Date and time" value="19 Dec, 5 PM" onChangeText={() => undefined} />
          <Field label="Location" value="Clubhouse lawn" onChangeText={() => undefined} />
          <Field label="Capacity" value="100" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Description" value="Food stalls, games and music." onChangeText={() => undefined} multiline />
          <Btn label="Save event" variant="outline" />
          <Btn label="Cancel event" variant="outline" />
        </View>
        <Btn label="Back to overview" variant="outline" style={{ marginTop: 14 }} onPress={() => nav.back()} />
      </Scroll>
    </Screen>
  );
}

export function AdminRolesScreen() {
  const [role, setRole] = useState("Admin");
  const [granted, setGranted] = useState<string[]>(adminRoles[0]?.perms ?? []);
  const [saved, setSaved] = useState(false);

  function pick(next: string): void {
    setRole(next);
    const found = adminRoles.find((r) => r.role === next);
    setGranted(found ? found.perms : []);
    setSaved(false);
  }

  function toggle(perm: string): void {
    setGranted((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
    setSaved(false);
  }

  return (
    <Screen>
      <AdminBar title="Roles and permissions" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={adminRoles.map((r) => r.role)} value={role} onChange={pick} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {permissionList.map((p) => {
            const on = granted.includes(p.key);
            return (
              <Pressable
                key={p.key}
                onPress={() => toggle(p.key)}
                style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: on ? c.lime : c.white, borderRadius: 18, padding: 14 }}
              >
                <View style={{ flex: 1 }}>
                  <T variant="label">{p.label}</T>
                  <T variant="small" color={c.muted}>
                    {p.code}
                  </T>
                </View>
                <Icon name={on ? "check" : "x"} size={18} color={c.ink} />
              </Pressable>
            );
          })}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Changes are saved to the audit history.
        </T>
        <Btn label={saved ? "Role saved" : "Save role"} icon={saved ? "check" : undefined} style={{ marginTop: 12 }} onPress={() => setSaved(true)} />
      </Scroll>
    </Screen>
  );
}

export function AdminCommitteeScreen() {
  return (
    <Screen>
      <AdminBar title="Committee" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {adminCommittee.map((m) => (
            <ListRow
              key={m.role}
              avatar={m.name === "Vacant" ? "?" : m.name.split(" ").map((s) => s.charAt(0)).join("").slice(0, 2)}
              bg={m.name === "Vacant" ? c.line : c.lavender}
              title={`${m.role} · ${m.name}`}
              meta={m.flat}
              right={m.name === "Vacant" ? <Btn label="Assign" style={{ minHeight: 34, paddingHorizontal: 12 }} /> : undefined}
            />
          ))}
        </View>
        <Btn label="Assign member" icon="plus" style={{ marginTop: 12 }} />
        <Btn label="Roles and permissions" variant="outline" style={{ marginTop: 10 }} onPress={() => undefined} />
      </Scroll>
    </Screen>
  );
}

const moreModules: { label: string; icon: "chart" | "file" | "users" | "sun" | "package" | "ticket" | "search" | "book" | "grid" | "shield" | "settings" | "eye"; to: "adminReports" | "adminDocuments" | "adminWorkers" | "adminBookings" | "adminParcels" | "adminStaff" | "adminLostFound" | "adminEssentials" | "adminResidents" | "adminCommittee" | "adminRoles" | "adminSettings" }[] = [
  { label: "Reports", icon: "chart", to: "adminReports" },
  { label: "Documents", icon: "file", to: "adminDocuments" },
  { label: "Workers", icon: "users", to: "adminWorkers" },
  { label: "Amenities", icon: "sun", to: "adminBookings" },
  { label: "Parcels", icon: "package", to: "adminParcels" },
  { label: "Daily help", icon: "users", to: "adminStaff" },
  { label: "Lost, found", icon: "search", to: "adminLostFound" },
  { label: "Essentials", icon: "book", to: "adminEssentials" },
  { label: "Residents", icon: "grid", to: "adminResidents" },
  { label: "Committee", icon: "shield", to: "adminCommittee" },
  { label: "Roles", icon: "eye", to: "adminRoles" },
  { label: "Settings", icon: "settings", to: "adminSettings" },
];

export function AdminMoreScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AdminBar title="More" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {moreModules.map((m) => (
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
        <Card style={{ marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="building" bg={c.orange} />
          <View style={{ flex: 1 }}>
            <T variant="label">Green Meadows</T>
            <T variant="small" color={c.muted}>
              Switch apartment
            </T>
          </View>
        </Card>
        <Btn label="Log out" variant="outline" icon="logout" style={{ marginTop: 12 }} onPress={() => nav.tab({ name: "home" })} />
      </Scroll>
    </Screen>
  );
}

export function AdminReportsScreen() {
  const max = Math.max(...adminReports.collection.map((x) => x.value));
  return (
    <Screen>
      <AdminBar title="Reports" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value={adminReports.outstanding} label="Outstanding" tone={c.orange} />
          <Stat value={adminReports.resolution} label="Avg. resolution" />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value={adminReports.resolved} label="Resolved complaints" tone={c.lime} />
          <Stat value={adminReports.registrations} label="Event registrations" tone={c.sky} />
        </View>

        <Card style={{ marginTop: 14, gap: 10 }}>
          <T variant="h3">Collection, last 6 months</T>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10, height: 120 }}>
            {adminReports.collection.map((x) => (
              <View key={x.month} style={{ flex: 1, alignItems: "center", gap: 4 }}>
                <T variant="tiny">{x.value}</T>
                <View style={{ width: "70%", height: (x.value / max) * 80, borderRadius: 8, backgroundColor: x.month === "Dec" ? c.orange : c.lavender }} />
                <T variant="tiny" color={c.muted}>
                  {x.month}
                </T>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: 12, gap: 8 }}>
          <T variant="h3">Open complaints by type</T>
          {adminReports.byCategory.map((row) => (
            <View key={row.label} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                {row.label}
              </T>
              <T variant="label">{row.count}</T>
            </View>
          ))}
        </Card>
        <Btn label="Export CSV" variant="outline" icon="download" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminDocumentsScreen() {
  return (
    <Screen>
      <AdminBar title="Documents" />
      <Scroll bottomSpace={24}>
        <Chips items={["Rules", "Minutes", "Finance", "Forms"]} value="Rules" onChange={() => undefined} />
        <View style={{ gap: 8, marginTop: 12 }}>
          {adminDocuments.map((d) => (
            <ListRow
              key={d.name}
              icon="file"
              bg={d.tone}
              title={d.name}
              meta={d.meta}
              right={<Pill bg={c.line} color={c.ink}>{d.access}</Pill>}
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Private by default. Choose who can see each file.
        </T>
        <Btn label="Upload document" icon="plus" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminWorkersScreen() {
  const [hidden, setHidden] = useState(false);
  return (
    <Screen>
      <AdminBar title="Workers" />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {adminWorkers.map((w) => (
            <ListRow
              key={w.name}
              avatar={w.initials}
              bg={w.tone}
              title={w.name}
              meta={w.meta}
              right={
                <Pill bg={w.status === "Waiting" ? c.line : w.status === "Review" ? c.orange : c.lime} color={w.status === "Review" ? c.white : c.ink}>
                  {w.status}
                </Pill>
              }
            />
          ))}
        </View>
        <Card bg={c.sun} style={{ marginTop: 12, gap: 4 }}>
          <T variant="label">Lata Pawar: waiting for consent</T>
          <T variant="small">Her listing stays hidden until she agrees. Her phone is never shown before that.</T>
        </Card>
        <Btn label={hidden ? "Consent request sent" : "Resend consent request"} variant="outline" style={{ marginTop: 12 }} onPress={() => setHidden(true)} />
        <Btn label="Add worker" icon="plus" style={{ marginTop: 10 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminBookingsScreen() {
  const [approved, setApproved] = useState<string[]>([]);
  return (
    <Screen>
      <AdminBar title="Amenity bookings" />
      <Scroll bottomSpace={24}>
        <Chips items={["Requests", "Today", "Slots"]} value="Requests" onChange={() => undefined} />
        <View style={{ gap: 8, marginTop: 12 }}>
          {adminBookings.map((b) => {
            const on = approved.includes(b.title);
            return (
              <Card key={b.title} style={{ gap: 6 }}>
                <T variant="label">{b.title}</T>
                <T variant="small" color={c.muted}>
                  {b.meta}
                </T>
                {b.action ? (
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                    <Btn label="Decline" variant="outline" style={{ flex: 1, minHeight: 38 }} />
                    <Btn label={on ? "Approved" : "Approve"} style={{ flex: 1, minHeight: 38 }} onPress={() => setApproved((p) => [...p, b.title])} />
                  </View>
                ) : (
                  <Pill bg={b.meta.includes("Full") ? c.orange : c.lime} color={b.meta.includes("Full") ? c.white : c.ink}>
                    {b.meta.includes("Full") ? "Full" : b.meta.includes("Open") || b.meta.includes("of 20") ? "Open" : "Booked"}
                  </Pill>
                )}
              </Card>
            );
          })}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          A booked slot cannot be booked twice.
        </T>
      </Scroll>
    </Screen>
  );
}

export function AdminParcelsScreen() {
  return (
    <Screen>
      <AdminBar title="Parcels and gate" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="34" label="Received today" tone={c.lime} />
          <Stat value="11" label="Waiting" tone={c.sun} />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Stat value="3" label="Over 2 days" tone={c.orange} />
          <Stat value="23" label="Collected today" tone={c.sky} />
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {parcelQueue.map((p) => (
            <ListRow
              key={p.flat + p.courier}
              icon="package"
              bg={p.status === "Collected" ? c.soft : c.sky}
              title={`${p.flat} · ${p.courier}`}
              meta={`${p.meta} · ${p.shelf}`}
              right={
                <Pill bg={p.status === "Over 2 days" ? c.orange : p.status === "Collected" ? c.line : c.lime} color={p.status === "Over 2 days" ? c.white : c.ink}>
                  {p.status === "Waiting" ? "Verify" : p.status === "Over 2 days" ? "Remind" : p.status}
                </Pill>
              }
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          Reminders go after 6 hours, then daily. Committee is told after 5 days.
        </T>
        <Btn label="Record parcel" icon="plus" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminStaffScreen() {
  return (
    <Screen>
      <AdminBar title="Daily help" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="41" label="Inside now, of 86" tone={c.lime} />
          <Stat value="5" label="On leave today" tone={c.sun} />
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {adminStaff.map((s) => (
            <ListRow
              key={s.name}
              avatar={s.initials}
              bg={s.tone}
              title={s.name}
              meta={s.meta}
              right={<Pill bg={c.line} color={c.ink}>{s.rating}</Pill>}
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          Salary records belong to each flat. The committee cannot see them.
        </T>
        <Btn label="Register staff" icon="plus" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminLostFoundScreen() {
  return (
    <Screen>
      <AdminBar title="Lost and found" />
      <Scroll bottomSpace={24}>
        <Chips items={["All", "Claims", "Reported"]} value="All" onChange={() => undefined} />
        <View style={{ gap: 8, marginTop: 12 }}>
          {adminLostFound.map((l) => (
            <ListRow
              key={l.title}
              icon="search"
              bg={c.sky}
              title={l.title}
              meta={l.meta}
              right={
                <Pill bg={l.status === "Verify" ? c.orange : c.line} color={l.status === "Verify" ? c.white : c.ink}>
                  {l.status}
                </Pill>
              }
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          Listings close after 30 days. Phone numbers are never shown.
        </T>
      </Scroll>
    </Screen>
  );
}

export function AdminEssentialsScreen() {
  return (
    <Screen>
      <AdminBar title="Essentials" />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value="412" label="Active subscriptions" tone={c.lime} />
          <Stat value="367" label="Deliveries tomorrow" tone={c.sun} />
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {adminVendors.map((v) => (
            <ListRow
              key={v.name}
              icon="book"
              bg={c.sky}
              title={v.name}
              meta={v.meta}
              right={<Btn label="Delivery list" style={{ minHeight: 34, paddingHorizontal: 12 }} />}
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          Lists go to vendors by tower after the 9 PM cut-off.
        </T>
        <Btn label="Add vendor" icon="plus" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

export function AdminSettingsScreen() {
  const [modules, setModules] = useState<string[]>(["Complaints", "Billing and payments", "Events", "Amenity booking"]);
  const all = ["Complaints", "Billing and payments", "Events", "Amenity booking", "Announcements", "Worker directory"];
  const [saved, setSaved] = useState(false);

  return (
    <Screen>
      <AdminBar title="Settings" />
      <Scroll bottomSpace={24}>
        <T variant="h3" style={{ marginBottom: 8 }}>
          Modules
        </T>
        <View style={{ gap: 8 }}>
          {all.map((m) => {
            const on = modules.includes(m);
            return (
              <Pressable
                key={m}
                onPress={() => {
                  setModules((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
                  setSaved(false);
                }}
                style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: on ? c.lime : c.white, borderRadius: 18, padding: 14 }}
              >
                <T variant="label">{m}</T>
                <T variant="tiny">{on ? "On" : "Off"}</T>
              </Pressable>
            );
          })}
        </View>
        <View style={{ gap: 12, marginTop: 14 }}>
          <Field label="How residents join" value="Code + admin approval" onChangeText={() => undefined} />
          <Field label="High priority target (hours)" value="4" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Other target (hours)" value="48" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Settlement account" value="••4821 · confirm before launch" onChangeText={() => undefined} />
        </View>
        <Btn label={saved ? "Settings saved" : "Save settings"} icon={saved ? "check" : undefined} style={{ marginTop: 14 }} onPress={() => setSaved(true)} />
      </Scroll>
    </Screen>
  );
}
