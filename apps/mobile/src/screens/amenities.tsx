import { useState } from "react";
import { Pressable, View } from "react-native";

import { activities, courtSlots, gymSlots, playArea, poolSlots, slotDays } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, Pill, Screen, Scroll, T, Tile } from "../ui";
import type { Screen as ScreenType } from "../types";

const amenityTiles: {
  title: string;
  meta: string;
  icon: "dumbbell" | "waves" | "ticket" | "key" | "users" | "calendar";
  bg: string;
  to: ScreenType;
}[] = [
  { title: "Gym", meta: "4 spots at 7 PM", icon: "dumbbell", bg: c.sun, to: { name: "bookSlot" } },
  { title: "Swimming", meta: "Open 6 to 10 AM", icon: "waves", bg: c.sky, to: { name: "bookSlot" } },
  { title: "Courts", meta: "Badminton, tennis", icon: "ticket", bg: c.lime, to: { name: "courts" } },
  { title: "Guest room", meta: "₹800 a night", icon: "key", bg: c.lavender, to: { name: "guestRoom" } },
  { title: "Play area", meta: "4 to 8 PM", icon: "users", bg: c.peach, to: { name: "activities" } },
  { title: "Calendar", meta: "6 this week", icon: "calendar", bg: c.white, to: { name: "activities" } },
];

export function AmenitiesScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Amenities" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {amenityTiles.map((item) => (
            <Pressable
              key={item.title}
              onPress={() => nav.go(item.to)}
              style={{ width: "48%", flexGrow: 1, backgroundColor: c.white, borderRadius: 22, padding: 14, gap: 8 }}
            >
              <Tile name={item.icon} bg={item.bg} size={48} />
              <T variant="h3">{item.title}</T>
              <T variant="small" color={c.muted}>
                {item.meta}
              </T>
            </Pressable>
          ))}
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          My next booking
        </T>
        <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="ticket" bg={c.lavender} />
          <View style={{ flex: 1 }}>
            <T variant="label">Badminton court 1</T>
            <T variant="small" color={c.muted}>
              Today, 7 to 8 PM
            </T>
          </View>
          <Pill bg={c.lime} color={c.ink}>
            Yours
          </Pill>
        </Card>

        <Btn
          label="Book a slot"
          icon="plus"
          style={{ marginTop: 14 }}
          onPress={() => nav.go({ name: "bookSlot" })}
        />
        <T variant="small" color={c.muted} center style={{ marginTop: 8 }}>
          Cancel up to 1 hour before. One slot per person a day.
        </T>
      </Scroll>
    </Screen>
  );
}

export function BookSlotScreen() {
  const nav = useNav();
  const [kind, setKind] = useState("Gym");
  const [day, setDay] = useState("Sat 19");
  const [picked, setPicked] = useState("7 PM");
  const [done, setDone] = useState(false);
  const groups = kind === "Gym" ? gymSlots : poolSlots;

  return (
    <Screen>
      <AppBar title="Book a slot" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Chips items={["Gym", "Pool"]} value={kind} onChange={setKind} />
        <View style={{ marginTop: 12 }}>
          <Chips
            items={slotDays.map((d) => `${d.label} ${d.date}`)}
            value={day}
            onChange={setDay}
          />
        </View>

        {groups.map((group) => (
          <View key={group.part} style={{ marginTop: 16 }}>
            <T variant="h3" style={{ marginBottom: 8 }}>
              {group.part}
            </T>
            <View style={{ gap: 8 }}>
              {group.slots.map((slot) => {
                const full = slot.left === 0;
                const on = picked === slot.time;
                return (
                  <Pressable
                    key={slot.time}
                    disabled={full}
                    onPress={() => setPicked(slot.time)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: on ? c.orange : c.white,
                      borderRadius: 18,
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      opacity: full ? 0.5 : 1,
                    }}
                  >
                    <T variant="label">{slot.time}</T>
                    <T variant="small" color={on ? "#3A1A0E" : c.muted}>
                      {full ? "0 left" : `${slot.left} left`}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <View style={{ gap: 12, marginTop: 16 }}>
          <Field label="Who is coming?" value="Priya, 1 person" onChangeText={() => undefined} />
          <T variant="small" color={c.muted}>
            Cancel up to 1 hour before. One slot per person a day.
          </T>
          {done ? (
            <Card bg={c.lime} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Icon name="check" size={20} color={c.ink} />
              <T variant="label">
                {kind} booked, {picked} on {day}
              </T>
            </Card>
          ) : null}
          <Btn
            label={done ? "Booked" : `Book ${kind.toLowerCase()}, ${picked}`}
            onPress={() => setDone(true)}
          />
        </View>
      </Scroll>
    </Screen>
  );
}

export function CourtsScreen() {
  const nav = useNav();
  const [sport, setSport] = useState("Badminton");
  const [day, setDay] = useState("Sat 19");
  const [court, setCourt] = useState("Court 1");
  const [picked, setPicked] = useState("8 PM");
  const [done, setDone] = useState(false);

  return (
    <Screen>
      <AppBar title="Courts" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Chips items={["Badminton", "Tennis"]} value={sport} onChange={setSport} />
        <View style={{ marginTop: 12 }}>
          <Chips items={slotDays.map((d) => `${d.label} ${d.date}`)} value={day} onChange={setDay} />
        </View>
        <View style={{ marginTop: 12 }}>
          <Chips items={["Court 1", "Court 2"]} value={court} onChange={setCourt} />
        </View>

        <View style={{ gap: 8, marginTop: 16 }}>
          {courtSlots.map((slot) => {
            const free = slot.state === "Free";
            const on = picked === slot.time && (free || slot.state === "Yours");
            const bg = on ? c.orange : c.white;
            return (
              <Pressable
                key={slot.time}
                disabled={!free}
                onPress={() => setPicked(slot.time)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: bg,
                  borderRadius: 18,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  opacity: slot.state === "Closed" ? 0.5 : 1,
                }}
              >
                <T variant="label">{slot.time}</T>
                <T variant="small" color={on ? "#3A1A0E" : c.muted}>
                  {slot.state}
                </T>
              </Pressable>
            );
          })}
        </View>

        <Card style={{ marginTop: 16, gap: 6 }}>
          <T variant="h3">
            {court} · {picked} to {picked.replace("PM", "PM")}
          </T>
          <T variant="small" color={c.muted}>
            {done ? "Booked" : "Free"} · 2 players
          </T>
          <Field label="Player names" value="Priya, Arjun" onChangeText={() => undefined} />
        </Card>
        <Btn
          label={done ? "Booking confirmed" : "Confirm booking"}
          icon={done ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setDone(true)}
        />
      </Scroll>
    </Screen>
  );
}

export function GuestRoomScreen() {
  const nav = useNav();
  const [nights, setNights] = useState(2);
  const [done, setDone] = useState(false);
  const total = 800 * nights + 500;

  return (
    <Screen>
      <AppBar title="Guest room" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field label="Check in" value="26 Dec" onChangeText={() => undefined} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Check out" value="28 Dec" onChangeText={() => undefined} />
            </View>
          </View>
          <Field label="Guest name" value="Mr. Rao" onChangeText={() => undefined} />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T variant="label">Guests</T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Pressable onPress={() => setNights((n) => Math.max(1, n - 1))}>
                <Tile name="x" bg={c.soft} size={34} iconSize={14} />
              </Pressable>
              <T variant="label">{nights} night{nights > 1 ? "s" : ""}</T>
              <Pressable onPress={() => setNights((n) => Math.min(5, n + 1))}>
                <Tile name="plus" bg={c.soft} size={34} iconSize={14} />
              </Pressable>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 12, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="body" color={c.muted}>
              ₹800 × {nights} nights
            </T>
            <T variant="label">₹{800 * nights}</T>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="body" color={c.muted}>
              Refundable deposit
            </T>
            <T variant="label">₹500</T>
          </View>
          <View style={{ height: 1, backgroundColor: c.line }} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="label">Total</T>
            <T variant="label">₹{total}</T>
          </View>
        </Card>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Needs committee approval. Free cancellation up to 48 hours before.
        </T>
        <Btn
          label={done ? "Request sent" : `Request and pay ₹${total}`}
          icon={done ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setDone(true)}
        />
      </Scroll>
    </Screen>
  );
}

export function ActivitiesScreen() {
  const nav = useNav();
  const [tab, setTab] = useState("Activities");
  return (
    <Screen>
      <AppBar title="Activities" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Chips items={["Activities", "Calendar", "Play area"]} value={tab} onChange={setTab} />

        {tab === "Play area" ? (
          <View style={{ gap: 8, marginTop: 14 }}>
            <T variant="h3">Play area today</T>
            {playArea.map((row) => (
              <Card key={row.label} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T variant="label">{row.label}</T>
                <T variant="small" color={c.muted}>
                  {row.time}
                </T>
              </Card>
            ))}
          </View>
        ) : (
          <View style={{ gap: 10, marginTop: 14 }}>
            {slotDays.slice(0, 5).map((day) => (
              <Card key={day.date} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
                <View style={{ width: 48, alignItems: "center" }}>
                  <T variant="tiny" color={c.muted}>
                    {day.label}
                  </T>
                  <T variant="h3">{day.date}</T>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  {activities
                    .filter((a) => a.meta.startsWith(`${day.label} ${day.date}`))
                    .map((a) => (
                      <View key={a.title} style={{ gap: 2 }}>
                        <T variant="label">{a.title}</T>
                        <T variant="small" color={c.muted}>
                          {a.meta}
                        </T>
                      </View>
                    ))}
                  {activities.filter((a) => a.meta.startsWith(`${day.label} ${day.date}`)).length === 0 ? (
                    <T variant="small" color={c.muted}>
                      No activity
                    </T>
                  ) : null}
                </View>
              </Card>
            ))}
          </View>
        )}
      </Scroll>
    </Screen>
  );
}
