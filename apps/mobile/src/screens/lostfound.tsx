import { useState } from "react";
import { View } from "react-native";

import { lostFoundItems } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Chips, Field, ListRow, Pill, Screen, Scroll, T, Tile } from "../ui";

export function LostFoundScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  const list = lostFoundItems.filter((item) => filter === "All" || item.type === filter);

  return (
    <Screen>
      <AppBar title="Lost and found" onBack={() => nav.back()} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Chips items={["All", "Lost", "Found"]} value={filter} onChange={setFilter} />
      </View>
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          {list.map((item) => (
            <ListRow
              key={item.id}
              icon={item.type === "Lost" ? "search" : "package"}
              bg={item.type === "Lost" ? c.sun : c.sky}
              title={item.title}
              meta={`${item.place} · ${item.when}`}
              onPress={() => nav.go({ name: "lostFoundItem", id: item.id })}
              right={
                <Pill bg={item.type === "Lost" ? c.orange : c.lime} color={c.ink}>
                  {item.type}
                </Pill>
              }
            />
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Btn label="I lost" icon="plus" style={{ flex: 1 }} onPress={() => nav.go({ name: "reportLost" })} />
          <Btn label="I found" icon="plus" variant="outline" style={{ flex: 1 }} onPress={() => nav.go({ name: "reportFound" })} />
        </View>
        <T variant="small" color={c.muted} center style={{ marginTop: 12 }}>
          Listings close after 30 days. Phone numbers are never shown.
        </T>
      </Scroll>
    </Screen>
  );
}

export function ReportLostScreen() {
  const nav = useNav();
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [detail, setDetail] = useState("");
  const [posted, setPosted] = useState(false);

  return (
    <Screen>
      <AppBar title="Report a lost item" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 12 }}>
          <Field label="What did you lose?" value={title} onChangeText={setTitle} placeholder="Car keys" />
          <Field label="Where did you last see it?" value={place} onChangeText={setPlace} placeholder="Basement P1" />
          <Field label="Description" value={detail} onChangeText={setDetail} placeholder="Two keys on a brown leather keyring." multiline />
          <View>
            <T variant="label" style={{ marginBottom: 8 }}>
              Add a photo (optional)
            </T>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[c.lavender, c.white].map((bg) => (
                <View
                  key={bg}
                  style={{
                    flex: 1,
                    height: 80,
                    borderRadius: 18,
                    backgroundColor: bg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="camera" size={22} color={c.ink} />
                </View>
              ))}
            </View>
          </View>
          <Card bg={c.sky} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icon name="bell" size={18} color={c.ink} />
            <View style={{ flex: 1 }}>
              <T variant="label">Get match alerts</T>
              <T variant="small" color={c.muted}>
                When a similar item is found
              </T>
            </View>
            <Pill bg={c.ink}>On</Pill>
          </Card>
          <Btn
            label={posted ? "Listing posted" : "Post listing"}
            icon={posted ? "check" : undefined}
            onPress={() => setPosted(true)}
          />
          {posted ? (
            <Btn label="See lost and found" variant="outline" onPress={() => nav.go({ name: "lostFound" })} />
          ) : null}
        </View>
      </Scroll>
    </Screen>
  );
}

export function ReportFoundScreen() {
  const nav = useNav();
  const [item, setItem] = useState("");
  const [place, setPlace] = useState("");
  const [where, setWhere] = useState("With security at Gate 1");
  const [posted, setPosted] = useState(false);

  return (
    <Screen>
      <AppBar title="Upload a found item" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 12 }}>
          <View>
            <T variant="label" style={{ marginBottom: 8 }}>
              Photo
            </T>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[
                { label: "Camera", bg: c.lavender },
                { label: "Gallery", bg: c.sky },
              ].map((box) => (
                <View
                  key={box.label}
                  style={{
                    flex: 1,
                    height: 88,
                    borderRadius: 18,
                    backgroundColor: box.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <Icon name="camera" size={22} color={c.ink} />
                  <T variant="tiny">{box.label}</T>
                </View>
              ))}
            </View>
          </View>
          <Field label="Item name" value={item} onChangeText={setItem} placeholder="Blue school bag" />
          <Field label="Found at" value={place} onChangeText={setPlace} placeholder="Play area bench" />
          <View>
            <T variant="label" style={{ marginBottom: 8 }}>
              Where is it now?
            </T>
            <Chips
              items={["With security at Gate 1", "With me"]}
              value={where}
              onChange={setWhere}
            />
          </View>
          <Card bg={c.peach}>
            <T variant="small">Do not photograph ID cards or bank cards. Hand them to security.</T>
          </Card>
          <Btn
            label={posted ? "Published to community" : "Publish to community"}
            icon={posted ? "check" : undefined}
            onPress={() => setPosted(true)}
          />
          {posted ? (
            <Btn label="See lost and found" variant="outline" onPress={() => nav.go({ name: "lostFound" })} />
          ) : null}
        </View>
      </Scroll>
    </Screen>
  );
}

export function LostFoundItemScreen({ id }: { id: string }) {
  const nav = useNav();
  const item = lostFoundItems.find((i) => i.id === id) ?? lostFoundItems[0]!;
  const [claimed, setClaimed] = useState(false);

  return (
    <Screen>
      <AppBar title={item.type === "Lost" ? "Lost item" : "Found item"} onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ backgroundColor: item.type === "Found" ? c.lime : c.sun, borderRadius: 24, padding: 18, gap: 6 }}>
          <Pill bg={c.ink} color={c.white}>
            {item.type} · {item.when}
          </Pill>
          <T variant="title" style={{ fontSize: 30, letterSpacing: -0.6, marginTop: 4 }}>
            {item.title}
          </T>
          <T variant="small">{item.place}</T>
        </View>

        <Card style={{ marginTop: 12, gap: 6 }}>
          <T variant="label">Details</T>
          <T variant="body" color={c.muted}>
            {item.detail}
          </T>
          {item.heldAt ? (
            <T variant="small" color={c.muted}>
              {item.heldAt}
            </T>
          ) : null}
        </Card>

        {item.by ? (
          <Card style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Tile name="user" bg={c.lavender} />
            <View style={{ flex: 1 }}>
              <T variant="label">Posted by {item.by}</T>
              <T variant="small" color={c.muted}>
                Phone number stays private
              </T>
            </View>
            <Btn label="Message" style={{ minHeight: 38, paddingHorizontal: 14 }} />
          </Card>
        ) : null}

        {item.type === "Found" ? (
          <>
            <Btn
              label={claimed ? "Claim sent to the finder" : "This is mine, claim it"}
              icon={claimed ? "check" : undefined}
              style={{ marginTop: 14 }}
              onPress={() => setClaimed(true)}
            />
            <T variant="small" color={c.muted} style={{ marginTop: 8 }}>
              Describe one hidden detail to claim.
            </T>
          </>
        ) : (
          <Btn label="I found this item" style={{ marginTop: 14 }} onPress={() => nav.go({ name: "reportFound" })} />
        )}
      </Scroll>
    </Screen>
  );
}
