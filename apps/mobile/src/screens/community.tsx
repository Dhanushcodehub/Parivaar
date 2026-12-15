import { View } from "react-native";

import { documents, events, family, visitors, workers } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, BottomBar, Btn, Card, Pill, Screen, Scroll, T, Tile } from "../ui";

export function EventsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 10,
        }}
      >
        <T variant="h1">Events</T>
        <Pill bg={c.lime}>{events.length} this month</Pill>
      </View>

      <Scroll>
        <View style={{ gap: 10 }}>
          {events.map((event) => (
            <View key={event.title} style={{ backgroundColor: event.bg, borderRadius: 24, padding: 16, gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Pill>{event.date}</Pill>
                <T variant="tiny" style={{ fontFamily: "PlusJakartaSans_700Bold" }}>
                  {event.going} going
                </T>
              </View>
              <T variant="h2" style={{ marginTop: 4 }}>
                {event.title}
              </T>
              <T variant="small">
                {event.place}, {event.time}
              </T>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                <Btn label="Join" onPress={() => nav.go({ name: "notifications" })} style={{ minHeight: 40 }} />
              </View>
            </View>
          ))}
        </View>
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

export function WorkersScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Workers" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ backgroundColor: c.lime, gap: 4 }}>
          <T variant="h3">Listed by your committee</T>
          <T variant="small">Every worker here is checked by the admins.</T>
        </Card>

        <View style={{ gap: 8, marginTop: 12 }}>
          {workers.map((worker) => (
            <View
              key={worker.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="user" bg={worker.tone} />
              <View style={{ flex: 1 }}>
                <T variant="label">{worker.name}</T>
                <T variant="small" color={c.muted}>
                  {worker.job} · {worker.rating} ★ · {worker.jobs} jobs
                </T>
              </View>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  borderWidth: 1.5,
                  borderColor: c.ink,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="phone" size={16} color={c.ink} />
              </View>
            </View>
          ))}
        </View>
      </Scroll>
    </Screen>
  );
}

export function DocumentsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Documents" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {documents.map((doc) => (
            <View
              key={doc.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="file" bg={doc.tone} />
              <View style={{ flex: 1 }}>
                <T variant="label">{doc.name}</T>
                <T variant="small" color={c.muted}>
                  {doc.meta}
                </T>
              </View>
              <Icon name="download" size={18} color={c.muted} />
            </View>
          ))}
        </View>
        <T variant="small" color={c.muted} center style={{ marginTop: 14 }}>
          Documents stay inside Green Meadows.
        </T>
      </Scroll>
    </Screen>
  );
}

export function VisitorsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Visitors" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ backgroundColor: c.orange, gap: 6 }}>
          <Tile name="scan" bg={c.white} />
          <T variant="h2" style={{ marginTop: 6 }}>
            A pass for your guest
          </T>
          <T variant="small">The guard sees the pass at the gate. No phone call needed.</T>
          <Btn label="Create a visitor pass" icon="arrowUpRight" style={{ marginTop: 6, minHeight: 46 }} />
        </Card>

        <View style={{ gap: 8, marginTop: 12 }}>
          {visitors.map((visitor) => (
            <View
              key={visitor.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="car" bg={c.sky} />
              <View style={{ flex: 1 }}>
                <T variant="label">{visitor.name}</T>
                <T variant="small" color={c.muted}>
                  {visitor.meta}
                </T>
              </View>
              <Pill bg={visitor.status === "Inside" ? c.lime : c.line} color={c.ink}>
                {visitor.status}
              </Pill>
            </View>
          ))}
        </View>
      </Scroll>
    </Screen>
  );
}

export function FamilyScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Family members" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {family.map((member) => (
            <View
              key={member.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="user" bg={member.tone} />
              <View style={{ flex: 1 }}>
                <T variant="label">{member.name}</T>
                <T variant="small" color={c.muted}>
                  {member.meta}
                </T>
              </View>
              <Icon name="chevronRight" size={18} color={c.muted} />
            </View>
          ))}
        </View>

        <Btn label="Add a family member" icon="plus" variant="outline" style={{ marginTop: 14 }} />
        <T variant="small" color={c.muted} style={{ marginTop: 10 }}>
          Family members see bills and complaints for the flat. Only you can remove a member.
        </T>
      </Scroll>
    </Screen>
  );
}
