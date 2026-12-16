import { useState } from "react";
import { Pressable, View } from "react-native";

import { essentialItems, essentialsSubs } from "../data";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, ListRow, Pill, Screen, Scroll, T, Tile } from "../ui";

export function EssentialsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Essentials" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.ink, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small" color={c.lime}>
            Tomorrow, by 7 AM
          </T>
          <T variant="h2" color={c.white}>
            3 deliveries
          </T>
          <T variant="small" color="#CFC9BA">
            Milk, water, newspaper
          </T>
        </View>

        <View style={{ gap: 8, marginTop: 14 }}>
          {essentialsSubs.map((s) => (
            <ListRow
              key={s.name}
              icon="book"
              bg={s.paused ? c.line : c.sky}
              title={s.name}
              meta={s.meta}
              right={
                s.paused ? (
                  <Pill bg={c.sun} color={c.ink}>
                    Paused
                  </Pill>
                ) : undefined
              }
            />
          ))}
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Btn
            label="New subscription"
            icon="plus"
            style={{ flex: 1, minHeight: 46 }}
            onPress={() => nav.go({ name: "newSubscription" })}
          />
          <Btn
            label="Pause"
            variant="outline"
            style={{ flex: 1, minHeight: 46 }}
            onPress={() => nav.go({ name: "pauseDelivery" })}
          />
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Monthly summary
        </T>
        <Card style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <T variant="label">December</T>
              <T variant="small" color={c.muted}>
                ₹1,672 so far
              </T>
            </View>
            <Btn
              label="View tracking"
              variant="outline"
              style={{ minHeight: 38, paddingHorizontal: 14 }}
              onPress={() => nav.go({ name: "essentialTracking" })}
            />
          </View>
        </Card>
      </Scroll>
    </Screen>
  );
}

const items = [
  { name: "Milk, 500 ml", price: 35, qty: 2 },
  { name: "Bread", price: 45, qty: 1 },
  { name: "Eggs, 6", price: 54, qty: 1 },
  { name: "Curd, 400 g", price: 40, qty: 0 },
];

export function NewSubscriptionScreen() {
  const nav = useNav();
  const [qtys, setQtys] = useState(items.map((i) => i.qty));
  const [freq, setFreq] = useState("Daily");
  const [done, setDone] = useState(false);
  const perDay = items.reduce((sum, item, i) => sum + item.price * (qtys[i] ?? 0), 0);

  function change(index: number, delta: number): void {
    setQtys((prev) => prev.map((q, i) => (i === index ? Math.max(0, q + delta) : q)));
  }

  return (
    <Screen>
      <AppBar title="Add items" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Chips items={["Milk", "Water", "Newspaper", "Grocery"]} value="Milk" onChange={() => undefined} />
        <View style={{ gap: 8, marginTop: 14 }}>
          {items.map((item, index) => (
            <Card key={item.name} style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <T variant="label">{item.name}</T>
                <T variant="small" color={c.muted}>
                  ₹{item.price}
                </T>
              </View>
              <Pressable
                onPress={() => change(index, -1)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: c.soft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T variant="label">−</T>
              </Pressable>
              <T variant="label" style={{ width: 28, textAlign: "center" }}>
                {qtys[index]}
              </T>
              <Pressable
                onPress={() => change(index, 1)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: c.ink,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T variant="label" color={c.white}>
                  +
                </T>
              </Pressable>
            </Card>
          ))}
        </View>

        <View style={{ marginTop: 14 }}>
          <T variant="label" style={{ marginBottom: 8 }}>
            How often?
          </T>
          <Chips items={["Daily", "Alternate", "Weekly"]} value={freq} onChange={setFreq} />
        </View>
        <View style={{ marginTop: 14, gap: 12 }}>
          <Field label="Start date" value="17 Dec" onChangeText={() => undefined} />
          <Field label="Vendor" value="Baner Fresh Mart" onChangeText={() => undefined} />
        </View>
        <Btn
          label={done ? "Subscribed" : `Subscribe · ₹${perDay} a day`}
          icon={done ? "check" : undefined}
          style={{ marginTop: 14 }}
          onPress={() => setDone(true)}
        />
        {done ? (
          <Btn label="Back to essentials" variant="outline" style={{ marginTop: 10 }} onPress={() => nav.back()} />
        ) : null}
      </Scroll>
    </Screen>
  );
}

const days = Array.from({ length: 31 }, (_, i) => i + 1);

export function PauseDeliveryScreen() {
  const nav = useNav();
  const [paused, setPaused] = useState(false);
  return (
    <Screen>
      <AppBar title="Pause or resume" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 4 }}>
          <T variant="label">Milk, 1 litre</T>
          <T variant="small" color={c.muted}>
            Daily
          </T>
        </Card>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          December
        </T>
        <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {days.map((d) => {
            const off = d >= 24 && d <= 28;
            return (
              <View
                key={d}
                style={{
                  width: 30,
                  height: 34,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: off ? c.peach : d <= 16 ? c.lime : c.soft,
                }}
              >
                <T variant="tiny">{d}</T>
              </View>
            );
          })}
        </Card>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="From" value="24 Dec" onChangeText={() => undefined} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Until" value="28 Dec" onChangeText={() => undefined} />
          </View>
        </View>
        <Card bg={c.sun} style={{ marginTop: 12, gap: 2 }}>
          <T variant="label">5 days paused</T>
          <T variant="small">Resumes 29 Dec. You save ₹340.</T>
        </Card>
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Changes before 9 PM apply next morning.
        </T>
        <Btn
          label={paused ? "Deliveries paused" : "Pause deliveries"}
          icon={paused ? "check" : undefined}
          style={{ marginTop: 12 }}
          onPress={() => setPaused(true)}
        />
        {paused ? (
          <Btn label="Resume deliveries" variant="outline" style={{ marginTop: 10 }} onPress={() => setPaused(false)} />
        ) : null}
      </Scroll>
    </Screen>
  );
}

export function EssentialTrackingScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Monthly tracking" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.lime, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small">December</T>
          <T variant="title" style={{ fontSize: 40, letterSpacing: -1 }}>
            ₹1,672
          </T>
          <T variant="small">15 days · 2 missed, not charged</T>
        </View>

        <View style={{ gap: 8, marginTop: 14 }}>
          {essentialItems.map((item) => (
            <ListRow
              key={item.name}
              icon="book"
              bg={c.sky}
              title={item.name}
              meta={item.meta}
              right={<T variant="label">{item.amount}</T>}
            />
          ))}
        </View>

        <Btn label="Pay ₹1,672" style={{ marginTop: 14 }} />
        <Btn label="Report a missed delivery" variant="outline" style={{ marginTop: 10 }} />
        <Btn label="Download statement" variant="outline" icon="download" style={{ marginTop: 10 }} />
      </Scroll>
    </Screen>
  );
}
