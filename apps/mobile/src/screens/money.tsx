import { useState } from "react";
import { Pressable, View } from "react-native";

import { billLines, payments } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, BottomBar, Btn, Card, Pill, Screen, Scroll, T, Tile } from "../ui";

export function BillScreen() {
  const nav = useNav();
  const [paid, setPaid] = useState(false);

  return (
    <Screen>
      <AppBar title="Maintenance" onBack={() => nav.back()} />

      <Scroll>
        <View style={{ backgroundColor: c.orange, borderRadius: 24, padding: 20, gap: 8 }}>
          <Pill bg={c.ink} color={c.white}>
            {paid ? "Paid · receipt ready" : "Due in 7 days"}
          </Pill>
          <T variant="label" style={{ marginTop: 4 }}>
            December maintenance
          </T>
          <T variant="title" style={{ fontSize: 42, lineHeight: 46, letterSpacing: -1.5 }}>
            ₹4,250
          </T>
          {paid ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Icon name="check" size={18} color={c.ink} />
              <T variant="small" style={{ fontFamily: "PlusJakartaSans_700Bold" }}>
                Paid with UPI. Do not pay again.
              </T>
            </View>
          ) : (
            <Btn label="Pay now" icon="arrowUpRight" onPress={() => nav.go({ name: "checkout" })} style={{ minHeight: 46 }} />
          )}
        </View>

        <Card style={{ marginTop: 12, gap: 10 }}>
          <T variant="h3">What this bill covers</T>
          {billLines.map(([label, value]) => (
            <View key={label} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                {label}
              </T>
              <T variant="label">{value}</T>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: c.line }} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="label">Total</T>
            <T variant="label">₹4,250</T>
          </View>
        </Card>

        <Card style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="shield" bg={c.lime} />
          <View style={{ flex: 1 }}>
            <T variant="label">Pay safely with Razorpay</T>
            <T variant="small" color={c.muted}>
              Parivaar never stores your card or UPI details.
            </T>
          </View>
        </Card>

        <View style={{ marginTop: 16, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T variant="h3">Past bills</T>
            <Pill bg={c.line} color={c.ink}>
              {payments.length} paid
            </Pill>
          </View>
          {payments.map((item) => (
            <View
              key={item.month}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="receipt" bg={c.soft} />
              <View style={{ flex: 1 }}>
                <T variant="label">{item.month}</T>
                <T variant="small" color={c.muted}>
                  {item.method} · {item.date}
                </T>
              </View>
              <T variant="label">{item.amount}</T>
            </View>
          ))}
        </View>
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

export function CheckoutScreen() {
  const nav = useNav();
  const [method, setMethod] = useState("UPI");
  const [done, setDone] = useState(false);
  const methods = [
    { name: "UPI", meta: "Any UPI app" },
    { name: "Card", meta: "Debit or credit" },
    { name: "Net banking", meta: "All major banks" },
  ];

  if (done) {
    return (
      <Screen>
        <AppBar title="Receipt" onBack={() => nav.tab({ name: "home" })} />
        <Scroll bottomSpace={24}>
          <View style={{ backgroundColor: c.lime, borderRadius: 24, padding: 20, gap: 6 }}>
            <Icon name="check" size={28} color={c.ink} />
            <T variant="h2">Payment successful</T>
            <T variant="small">Receipt PV-2026-0811</T>
          </View>
          <Card style={{ marginTop: 12, gap: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                Amount
              </T>
              <T variant="label">₹4,250</T>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                Method · Date
              </T>
              <T variant="label">
                {method} · 12 Nov
              </T>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T variant="body" color={c.muted}>
                Flat
              </T>
              <T variant="label">B-402 · December 2026</T>
            </View>
          </Card>
          <Btn label="Download receipt" icon="download" variant="outline" style={{ marginTop: 12 }} />
          <Btn label="See payment history" style={{ marginTop: 10 }} onPress={() => nav.go({ name: "payments" })} />
          <Btn label="Back to home" variant="outline" style={{ marginTop: 10 }} onPress={() => nav.tab({ name: "home" })} />
        </Scroll>
      </Screen>
    );
  }

  return (
    <Screen>
      <AppBar title="Checkout" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.ink, borderRadius: 24, padding: 18, gap: 4 }}>
          <T variant="small" color="#CFC9BA">
            Green Meadows Residency
          </T>
          <T variant="title" color={c.white} style={{ fontSize: 40, letterSpacing: -1 }}>
            ₹4,250
          </T>
          <T variant="small" color="#CFC9BA">
            December 2026 · B-402
          </T>
        </View>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Pay with
        </T>
        <View style={{ gap: 8 }}>
          {methods.map((m) => {
            const on = method === m.name;
            return (
              <Pressable
                key={m.name}
                onPress={() => setMethod(m.name)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  backgroundColor: on ? c.orange : c.white,
                  borderRadius: 20,
                  padding: 14,
                }}
              >
                <View style={{ flex: 1 }}>
                  <T variant="label">{m.name}</T>
                  <T variant="small" color={on ? "#3A1A0E" : c.muted}>
                    {m.meta}
                  </T>
                </View>
                {on ? <Icon name="check" size={18} color={c.ink} /> : null}
              </Pressable>
            );
          })}
        </View>

        <Card bg={c.sun} style={{ marginTop: 12 }}>
          <T variant="small">If payment shows pending, please do not pay again.</T>
        </Card>

        <Btn label="Pay ₹4,250 securely" style={{ marginTop: 14 }} onPress={() => setDone(true)} />
        <T variant="small" color={c.muted} center style={{ marginTop: 10 }}>
          Parivaar does not store card details.
        </T>
      </Scroll>
    </Screen>
  );
}

export function PaymentsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Payment history" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 4 }}>
          <T variant="small" color={c.muted}>
            Total paid this year
          </T>
          <T variant="title" style={{ fontSize: 38, letterSpacing: -1 }}>
            ₹16,700
          </T>
          <Pill bg={c.lime}>4 receipts</Pill>
        </Card>

        <View style={{ gap: 8, marginTop: 12 }}>
          {payments.map((item) => (
            <View
              key={item.month}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="wallet" bg={c.sky} />
              <View style={{ flex: 1 }}>
                <T variant="label">{item.month}</T>
                <T variant="small" color={c.muted}>
                  {item.method} · {item.date}
                </T>
              </View>
              <View style={{ alignItems: "flex-end", gap: 3 }}>
                <T variant="label">{item.amount}</T>
                <Pill bg={c.lime} style={{ paddingVertical: 1 }}>
                  Paid
                </Pill>
              </View>
            </View>
          ))}
        </View>

        <Btn label="Download all receipts" variant="outline" style={{ marginTop: 14 }} icon="download" />
      </Scroll>
    </Screen>
  );
}
