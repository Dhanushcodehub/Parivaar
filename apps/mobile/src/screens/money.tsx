import { useState } from "react";
import { View } from "react-native";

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
            <Btn label="Pay now" icon="arrowUpRight" onPress={() => setPaid(true)} style={{ minHeight: 46 }} />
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
