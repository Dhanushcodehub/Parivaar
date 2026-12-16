import { useState } from "react";
import { View } from "react-native";

import { announcements, documents, events, family, visitors, workerFilters, workerProfiles, workers } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, BottomBar, Btn, Card, Chips, Field, ListRow, Pill, Screen, Scroll, T, Tile } from "../ui";

export function EventsScreen() {
  const nav = useNav();
  const [tab, setTab] = useState("Events");
  const [filter, setFilter] = useState("All");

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
        <T variant="h1">Community</T>
        <Pill bg={c.lime}>{tab === "News" ? announcements.length : events.length} new</Pill>
      </View>

      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["News", "Events", "Workers", "Docs"]} value={tab} onChange={setTab} />
      </View>

      <Scroll>
        {tab === "News" ? (
          <View style={{ gap: 10 }}>
            {announcements.map((item) => (
              <View key={item.title + item.by} style={{ backgroundColor: item.bg, borderRadius: 24, padding: 16, gap: 4 }}>
                <Pill>{item.tag}</Pill>
                <T variant="h2" style={{ marginTop: 4 }}>
                  {item.title}
                </T>
                <T variant="small">{item.text}</T>
                <T variant="tiny" style={{ fontFamily: "PlusJakartaSans_700Bold", marginTop: 4 }}>
                  {item.by}
                </T>
              </View>
            ))}
          </View>
        ) : null}

        {tab === "Events" ? (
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
                  <Btn
                    label="View and join"
                    onPress={() => nav.go({ name: "eventDetail", title: event.title })}
                    style={{ minHeight: 40 }}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {tab === "Workers" ? (
          <View style={{ gap: 10 }}>
            <Chips items={workerFilters} value={filter} onChange={setFilter} />
            {workers
              .filter((w) => filter === "All" || w.job === filter)
              .map((w) => {
                const p = workerProfiles[w.name];
                return (
                  <ListRow
                    key={w.name}
                    avatar={w.name
                      .split(" ")
                      .map((s) => s.charAt(0))
                      .join("")
                      .slice(0, 2)}
                    bg={w.tone}
                    title={w.name}
                    meta={`${w.job}${p ? ` · ${p.area}` : ""} ${p ? `· ${p.recommend} recommend` : ""}`}
                    onPress={() => nav.go({ name: "workerDetail", worker: w.name })}
                    right={
                      <Pill bg={p?.verified ? c.lime : c.line} color={c.ink}>
                        {p?.verified ? "ID checked" : "Not verified"}
                      </Pill>
                    }
                  />
                );
              })}
          </View>
        ) : null}

        {tab === "Docs" ? (
          <View style={{ gap: 8 }}>
            {documents.map((doc) => (
              <ListRow
                key={doc.name}
                icon="file"
                bg={doc.tone}
                title={doc.name}
                meta={doc.meta}
                right={<Icon name="download" size={18} color={c.muted} />}
              />
            ))}
            <T variant="small" color={c.muted} center style={{ marginTop: 8 }}>
              Documents stay inside Green Meadows.
            </T>
          </View>
        ) : null}
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

export function EventDetailScreen({ title }: { title: string }) {
  const nav = useNav();
  const event = events.find((e) => e.title === title) ?? events[0]!;
  const [count, setCount] = useState(3);
  const [done, setDone] = useState(false);

  return (
    <Screen>
      <AppBar title="Event details" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: event.bg, borderRadius: 24, padding: 18, gap: 6 }}>
          <Pill>{event.date}</Pill>
          <T variant="title" style={{ fontSize: 30, letterSpacing: -0.6, marginTop: 4 }}>
            {event.title}
          </T>
          <T variant="small">
            {event.date} · {event.time}
          </T>
          <T variant="small">{event.place}</T>
        </View>

        <Card style={{ marginTop: 12, gap: 6 }}>
          <T variant="body" color={c.muted}>
            Food stalls, games for children and music by residents. Open to all flats.
          </T>
          <T variant="label" style={{ marginTop: 4 }}>
            {event.going} of 100 joined
          </T>
        </Card>

        {done ? (
          <Card bg={c.lime} style={{ marginTop: 12, gap: 6 }}>
            <T variant="h2">You are in!</T>
            <T variant="small">
              {count} {count === 1 ? "person" : "people"} · Ref EV-219
            </T>
            <Btn
              label="Cancel registration"
              variant="outline"
              style={{ marginTop: 6, minHeight: 42 }}
              onPress={() => setDone(false)}
            />
          </Card>
        ) : (
          <View style={{ gap: 12, marginTop: 12 }}>
            <T variant="h3">Register</T>
            <T variant="small" color={c.muted}>
              {event.title} · {event.date} · {event.time} · B-402
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <T variant="label">Number of people</T>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Btn label="−" variant="outline" style={{ minHeight: 36, paddingHorizontal: 14 }} onPress={() => setCount((n) => Math.max(1, n - 1))} />
                <T variant="label">{count}</T>
                <Btn label="+" variant="outline" style={{ minHeight: 36, paddingHorizontal: 14 }} onPress={() => setCount((n) => Math.min(10, n + 1))} />
              </View>
            </View>
            <Field label="Note for organisers (optional)" value="" onChangeText={() => undefined} />
            <Btn label="Confirm registration" icon="check" onPress={() => setDone(true)} />
            <T variant="small" color={c.muted}>
              One registration per flat.
            </T>
          </View>
        )}
      </Scroll>
    </Screen>
  );
}

export function WorkersScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  return (
    <Screen>
      <AppBar title="Workers" onBack={() => nav.back()} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={workerFilters} value={filter} onChange={setFilter} />
      </View>
      <Scroll bottomSpace={24}>
        <Card style={{ backgroundColor: c.lime, gap: 4 }}>
          <T variant="h3">Listed by your committee</T>
          <T variant="small">Every worker here is checked by the admins.</T>
        </Card>

        <View style={{ gap: 8, marginTop: 12 }}>
          {workers
            .filter((w) => filter === "All" || w.job === filter)
            .map((worker) => {
              const p = workerProfiles[worker.name];
              return (
                <ListRow
                  key={worker.name}
                  avatar={worker.name
                    .split(" ")
                    .map((s) => s.charAt(0))
                    .join("")
                    .slice(0, 2)}
                  bg={worker.tone}
                  title={worker.name}
                  meta={`${worker.job}${p ? ` · ${p.area}` : ""} · ${worker.rating} ★ · ${worker.jobs} jobs`}
                  onPress={() => nav.go({ name: "workerDetail", worker: worker.name })}
                  right={<Icon name="chevronRight" size={18} color={c.muted} />}
                />
              );
            })}
        </View>
      </Scroll>
    </Screen>
  );
}

export function WorkerDetailScreen({ name }: { name: string }) {
  const nav = useNav();
  const worker = workers.find((w) => w.name === name) ?? workers[0]!;
  const p = workerProfiles[worker.name];

  return (
    <Screen>
      <AppBar title="Worker" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <Tile name="user" bg={worker.tone} size={58} />
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="h2">{worker.name}</T>
            <T variant="small" color={c.muted}>
              {worker.job} · {p?.years ?? 5} years · {p?.languages ?? "Hindi"}
            </T>
            <T variant="small" color={c.muted}>
              {p?.hours ?? "Mon to Sat, 9 AM to 6 PM"}
            </T>
          </View>
        </Card>

        <Btn label={`Call ${worker.name.split(" ")[0]}`} icon="phone" style={{ marginTop: 12 }} />
        <T variant="small" color={c.muted} center style={{ marginTop: 8 }}>
          Number shared with his consent.
        </T>

        <Card style={{ marginTop: 14, gap: 8 }}>
          <T variant="label">
            {p?.recommend ?? worker.jobs} recommend
          </T>
          {(p?.quotes ?? [{ text: "Good work, on time.", by: "B-101" }]).map((q) => (
            <View key={q.text} style={{ gap: 2 }}>
              <T variant="body">"{q.text}"</T>
              <T variant="tiny" color={c.muted}>
                {q.by}
              </T>
            </View>
          ))}
          <T variant="small" color={c.muted}>
            Resident opinions, not verification.
          </T>
        </Card>

        <Card bg={p?.verified ? c.lime : c.line} style={{ marginTop: 10, gap: 4 }}>
          <T variant="label">{p?.verified ? "ID document checked" : "Not verified"}</T>
          <T variant="small">Skills and background are not checked.</T>
        </Card>

        <Btn label="Report or request correction" variant="outline" style={{ marginTop: 12 }} />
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
            <ListRow
              key={doc.name}
              icon="file"
              bg={doc.tone}
              title={doc.name}
              meta={doc.meta}
              right={<Icon name="download" size={18} color={c.muted} />}
            />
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
            <ListRow
              key={visitor.name}
              icon="car"
              bg={c.sky}
              title={visitor.name}
              meta={visitor.meta}
              right={
                <Pill bg={visitor.status === "Inside" ? c.lime : c.line} color={c.ink}>
                  {visitor.status}
                </Pill>
              }
            />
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
            <ListRow
              key={member.name}
              icon="user"
              bg={member.tone}
              title={member.name}
              meta={member.meta}
              right={<Icon name="chevronRight" size={18} color={c.muted} />}
            />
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
