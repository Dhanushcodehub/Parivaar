import { useState } from "react";
import { Pressable, View } from "react-native";

import { dailyStaff, salaryRecords, staffNotices } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, ListRow, Pill, Screen, Scroll, T, Tile } from "../ui";

export function DailyHelpScreen() {
  const nav = useNav();
  const [tab, setTab] = useState("My staff");
  const [filter, setFilter] = useState("All");

  return (
    <Screen>
      <AppBar title="Daily help" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Chips items={["My staff", "Find help"]} value={tab} onChange={setTab} />

        {tab === "My staff" ? (
          <>
            <Pressable
              onPress={() => nav.go({ name: "staffAttendance" })}
              style={{ backgroundColor: c.ink, borderRadius: 24, padding: 16, marginTop: 14, gap: 6 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Tile name="user" bg={c.lime} />
                <View style={{ flex: 1 }}>
                  <T variant="h3" color={c.white}>
                    Sunita Bai
                  </T>
                  <T variant="small" color="#CFC9BA">
                    Maid · My home
                  </T>
                </View>
                <Icon name="chevronRight" size={18} color="#CFC9BA" />
              </View>
              <T variant="small" color={c.lime}>
                In today at 7:42 AM
              </T>
            </Pressable>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <Pressable
                onPress={() => nav.go({ name: "staffSalary" })}
                style={{ flex: 1, backgroundColor: c.white, borderRadius: 20, padding: 14, gap: 6 }}
              >
                <Tile name="wallet" bg={c.sun} />
                <T variant="label">Pay salary</T>
                <T variant="small" color={c.muted}>
                  ₹2,500 to pay
                </T>
              </Pressable>
              <Pressable
                onPress={() => nav.go({ name: "staffFeedback" })}
                style={{ flex: 1, backgroundColor: c.white, borderRadius: 20, padding: 14, gap: 6 }}
              >
                <Tile name="star" bg={c.lavender} />
                <T variant="label">Feedback</T>
                <T variant="small" color={c.muted}>
                  2 new notices
                </T>
              </Pressable>
            </View>

            <T variant="small" color={c.muted} style={{ marginTop: 14 }}>
              Listed with their consent. Ratings are from residents.
            </T>
          </>
        ) : (
          <>
            <View style={{ marginTop: 12 }}>
              <Chips
                items={["All", "Maid", "Cook", "Driver", "Cleaner"]}
                value={filter}
                onChange={setFilter}
              />
            </View>
            <View style={{ gap: 8, marginTop: 12 }}>
              {dailyStaff
                .filter((s) => filter === "All" || s.role === filter)
                .map((s) => (
                  <ListRow
                    key={s.name}
                    avatar={s.name
                      .split(" ")
                      .map((w) => w.charAt(0))
                      .join("")
                      .slice(0, 2)}
                    bg={s.tone}
                    title={`${s.name} · ${s.role}`}
                    meta={`${s.meta} · ${s.rating} ★ · ${s.flats} flats`}
                    right={<Icon name="phone" size={18} color={c.ink} />}
                  />
                ))}
            </View>
            <T variant="small" color={c.muted} style={{ marginTop: 14 }}>
              Listed with their consent. Ratings are from residents.
            </T>
          </>
        )}
      </Scroll>
    </Screen>
  );
}

const days = Array.from({ length: 31 }, (_, i) => i + 1);
const leaveDays = [18, 19];
const offDays = [7, 21];

export function StaffAttendanceScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Attendance" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="user" bg={c.lime} />
          <View style={{ flex: 1 }}>
            <T variant="h3">Sunita Bai</T>
            <T variant="small" color={c.muted}>
              Maid · My home
            </T>
          </View>
          <Pill bg={c.lime} color={c.ink}>
            In 7:42 AM
          </Pill>
        </Card>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16, marginBottom: 8 }}>
          <T variant="h3">December</T>
          <T variant="small" color={c.muted}>
            11 present · 2 off
          </T>
        </View>
        <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {days.map((d) => {
            const leave = leaveDays.includes(d);
            const off = offDays.includes(d);
            const present = d <= 16 && !leave && !off;
            return (
              <View
                key={d}
                style={{
                  width: 30,
                  height: 34,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: leave ? "#FFE3A8" : present ? c.lime : c.soft,
                  borderBottomWidth: leave ? 2 : 0,
                  borderBottomColor: c.orangeDeep,
                }}
              >
                <T variant="tiny">{d}</T>
              </View>
            );
          })}
        </Card>
        <T variant="small" color={c.muted} style={{ marginTop: 8 }}>
          Green: present. Red underlined: leave. Marked at the gate.
        </T>

        <Card style={{ marginTop: 12, gap: 4 }}>
          <T variant="label">Leave notice</T>
          <T variant="small" color={c.muted}>
            18 to 19 Dec · Family function
          </T>
        </Card>
        <Card style={{ marginTop: 10, gap: 4 }}>
          <T variant="label">Need a stand-in?</T>
          <T variant="small" color={c.muted}>
            2 maids free on those days
          </T>
        </Card>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Btn label="Mark attendance" variant="outline" style={{ flex: 1 }} />
          <Btn label="Pay salary" style={{ flex: 1 }} onPress={() => nav.go({ name: "staffSalary" })} />
        </View>
      </Scroll>
    </Screen>
  );
}

export function StaffSalaryScreen() {
  const nav = useNav();
  const [paid, setPaid] = useState(false);
  return (
    <Screen>
      <AppBar title="Salary" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.orange, borderRadius: 24, padding: 18, gap: 6 }}>
          <Pill bg={c.ink} color={c.white}>
            Due 1 Jan
          </Pill>
          <T variant="h3" style={{ marginTop: 6 }}>
            December salary, Sunita Bai
          </T>
          <T variant="title" style={{ fontSize: 40, letterSpacing: -1 }}>
            ₹2,500
          </T>
          <T variant="small">Advance taken ₹500</T>
        </View>

        <Card style={{ marginTop: 12, gap: 8 }}>
          {[
            ["Monthly salary", "₹3,000"],
            ["Advance", "− ₹500"],
            ["Unpaid leave", "₹0"],
          ].map(([k, v]) => (
            <View key={k} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                {k}
              </T>
              <T variant="label">{v}</T>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: c.line }} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="label">To pay</T>
            <T variant="label">₹2,500</T>
          </View>
        </Card>

        <Btn
          label={paid ? "Paid by UPI" : "Pay ₹2,500 by UPI"}
          icon={paid ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setPaid(true)}
        />
        <Btn label="Record cash payment" variant="outline" style={{ marginTop: 10 }} />

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Records
        </T>
        <View style={{ gap: 8 }}>
          {salaryRecords.map((r) => (
            <Card key={r.month} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <T variant="label">{r.month} · {r.meta}</T>
                <T variant="small" color={c.muted}>
                  Paid
                </T>
              </View>
              <T variant="label">{r.amount}</T>
            </Card>
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          Only your flat can see these records.
        </T>
      </Scroll>
    </Screen>
  );
}

export function StaffFeedbackScreen() {
  const nav = useNav();
  const [sent, setSent] = useState(false);
  return (
    <Screen>
      <AppBar title="Feedback" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <T variant="h3" style={{ marginBottom: 8 }}>
          Staff notices
        </T>
        <View style={{ gap: 8 }}>
          {staffNotices.map((n) => (
            <ListRow
              key={n.title}
              icon="bell"
              bg={c.sun}
              title={n.title}
              meta={n.meta}
              right={
                <Pill bg={c.orange} color={c.white}>
                  {n.status}
                </Pill>
              }
            />
          ))}
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Rate Sunita
        </T>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["On time", "Neat", "Polite"].map((tag, i) => (
            <Pressable
              key={tag}
              style={{
                backgroundColor: i === 0 ? c.lime : c.white,
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 9,
              }}
            >
              <T variant="tiny">{tag}</T>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 12 }}>
          <Field
            label="Your feedback"
            value="Very punctual and careful."
            onChangeText={() => undefined}
            multiline
          />
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 8 }}>
          Residents see your rating and flat tower, not your flat number.
        </T>
        <Btn
          label={sent ? "Feedback sent" : "Submit feedback"}
          icon={sent ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setSent(true)}
        />
      </Scroll>
    </Screen>
  );
}
