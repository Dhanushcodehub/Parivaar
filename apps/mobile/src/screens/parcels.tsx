import { useState } from "react";
import { View } from "react-native";

import { parcelHistory, parcelQueue } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, ListRow, Pill, Screen, Scroll, T, Tile } from "../ui";

const codeDigits = ["7", "3", "1", "9"];

export function ParcelScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="My parcels" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: c.orange, borderRadius: 24, padding: 20, gap: 8 }}>
          <Tile name="package" bg={c.white} size={44} />
          <T variant="h2" style={{ marginTop: 4 }}>
            Your parcel is here
          </T>
          <T variant="small">Show this code at Gate 1</T>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {codeDigits.map((d, i) => (
              <View
                key={i}
                style={{
                  width: 52,
                  height: 60,
                  borderRadius: 16,
                  backgroundColor: c.ink,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T variant="title" color={c.white}>
                  {d}
                </T>
              </View>
            ))}
          </View>
          <T variant="tiny" style={{ fontFamily: "PlusJakartaSans_700Bold" }}>
            Valid till 11:59 PM today
          </T>
          <T variant="small">Amazon · 1 box · Received 2:14 PM by Ravi</T>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Btn label="Record a parcel" variant="outline" style={{ flex: 1, minHeight: 46 }} onPress={() => nav.go({ name: "parcelRecord" })} />
          <Btn label="Verify code" style={{ flex: 1, minHeight: 46 }} onPress={() => nav.go({ name: "parcelVerify" })} />
        </View>

        <Card bg={c.sun} style={{ marginTop: 12, gap: 2 }}>
          <T variant="label">Reminder</T>
          <T variant="small">1 parcel waiting 2 days · Courier envelope at Gate 1</T>
        </Card>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Parcel history
        </T>
        <View style={{ gap: 8 }}>
          {parcelHistory.map((p) => (
            <ListRow
              key={p.title + p.meta}
              icon="package"
              bg={p.status === "Waiting" ? c.lime : c.soft}
              title={p.title}
              meta={p.meta}
              right={
                <Pill bg={p.status === "Waiting" ? c.ink : c.line} color={p.status === "Waiting" ? c.white : c.ink}>
                  {p.status}
                </Pill>
              }
            />
          ))}
        </View>
        <T variant="small" color={c.muted} style={{ marginTop: 12 }}>
          "Let someone else collect" shares the code with your family. "Ask security to hold" keeps it at Gate 1.
        </T>
      </Scroll>
    </Screen>
  );
}

export function ParcelRecordScreen() {
  const nav = useNav();
  const [courier, setCourier] = useState("Amazon");
  const [saved, setSaved] = useState(false);
  return (
    <Screen>
      <AppBar title="Record a parcel" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 4 }}>
          <T variant="label">Flat</T>
          <T variant="small" color={c.muted}>
            B-402 · Priya Sharma · will be notified
          </T>
        </Card>
        <View style={{ marginTop: 14 }}>
          <T variant="label" style={{ marginBottom: 8 }}>
            Courier
          </T>
          <Chips
            items={["Amazon", "Flipkart", "Food", "Other"]}
            value={courier}
            onChange={setCourier}
          />
        </View>
        <View style={{ gap: 12, marginTop: 14 }}>
          <Field label="Number of packages" value="1" onChangeText={() => undefined} keyboardType="number-pad" />
          <Field label="Shelf" value="S-07" onChangeText={() => undefined} />
          <View>
            <T variant="label" style={{ marginBottom: 8 }}>
              Photo of parcel
            </T>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[c.lavender, c.sky, c.white].map((bg, i) => (
                <View
                  key={bg}
                  style={{
                    flex: 1,
                    height: 78,
                    borderRadius: 18,
                    backgroundColor: bg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name={i === 2 ? "plus" : "camera"} size={22} color={c.ink} />
                </View>
              ))}
            </View>
          </View>
          <Btn
            label={saved ? "Recorded · resident notified" : "Record and notify"}
            icon={saved ? "check" : undefined}
            onPress={() => setSaved(true)}
          />
        </View>

        <T variant="h3" style={{ marginTop: 18, marginBottom: 8 }}>
          Gate queue
        </T>
        <View style={{ gap: 8 }}>
          {parcelQueue.map((p) => (
            <ListRow
              key={p.flat + p.courier}
              icon="package"
              bg={p.status === "Collected" ? c.soft : c.sky}
              title={`${p.flat} · ${p.courier}`}
              meta={`${p.meta} · Shelf ${p.shelf}`}
              right={
                <Pill bg={p.status === "Over 2 days" ? c.orange : c.line} color={p.status === "Over 2 days" ? c.white : c.ink}>
                  {p.status}
                </Pill>
              }
            />
          ))}
        </View>
      </Scroll>
    </Screen>
  );
}

export function ParcelVerifyScreen() {
  const nav = useNav();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "wrong">("idle");

  function check(): void {
    setState(code.trim() === "7319" ? "ok" : "wrong");
  }

  return (
    <Screen>
      <AppBar title="Hand over" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ gap: 4 }}>
          <T variant="label">B-402 · Amazon · 1 box · Shelf S-07</T>
          <T variant="small" color={c.muted}>
            Received today 2:14 PM
          </T>
        </Card>
        <View style={{ marginTop: 14 }}>
          <Field
            label="Enter resident code"
            value={code}
            onChangeText={setCode}
            placeholder="4-digit code"
            keyboardType="number-pad"
          />
        </View>
        {state === "ok" ? (
          <Card bg={c.lime} style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="check" size={18} color={c.ink} />
            <T variant="label">Code matches</T>
          </Card>
        ) : null}
        {state === "wrong" ? (
          <Card bg={c.peach} style={{ marginTop: 10 }}>
            <T variant="label">Wrong code. Try again.</T>
          </Card>
        ) : null}
        <Btn
          label={state === "ok" ? "Mark as collected" : "Check code"}
          style={{ marginTop: 12 }}
          onPress={() => (state === "ok" ? nav.back() : check())}
        />
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          A wrong code three times locks it. The resident gets a new one.
        </T>
      </Scroll>
    </Screen>
  );
}
