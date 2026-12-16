import { Pressable, View } from "react-native";

import { flats, notifications, session, weekDays } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c, f } from "../theme";
import { Avatar, BottomBar, Btn, IconButton, Pill, Screen, Scroll, T, Tile } from "../ui";

const quick = [
  { label: "Complain", icon: "wrench" as const, bg: c.sun, screen: { name: "newComplaint" as const } },
  { label: "Amenities", icon: "dumbbell" as const, bg: c.lavender, screen: { name: "amenities" as const } },
  { label: "Parcels", icon: "package" as const, bg: c.sky, screen: { name: "parcel" as const } },
  { label: "Daily help", icon: "users" as const, bg: c.lime, screen: { name: "dailyHelp" as const } },
  { label: "Lost, found", icon: "search" as const, bg: c.peach, screen: { name: "lostFound" as const } },
  { label: "Essentials", icon: "book" as const, bg: c.sun, screen: { name: "essentials" as const } },
  { label: "Events", icon: "calendar" as const, bg: c.lavender, screen: { name: "events" as const } },
  { label: "Workers", icon: "user" as const, bg: c.sky, screen: { name: "workers" as const } },
];

export function HomeScreen() {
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
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Avatar initials="PS" size={48} />
          <View style={{ gap: 2 }}>
            <T variant="h2" style={{ fontSize: 21 }}>
              Namaste, Priya
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              <T variant="small" color={c.muted}>
                Green Meadows · B-402
              </T>
              <Icon name="chevronDown" size={13} color={c.muted} />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <IconButton name="search" onPress={() => nav.go({ name: "help" })} />
          <IconButton name="bell" bg={c.ink} color={c.white} onPress={() => nav.go({ name: "notifications" })} />
        </View>
      </View>

      <Scroll>
        <View
          style={{
            backgroundColor: c.orange,
            borderRadius: 24,
            padding: 20,
            overflow: "hidden",
            gap: 8,
          }}
        >
          <View style={{ position: "absolute", right: 12, top: 14 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#B7A5FF" }} />
            <View
              style={{
                position: "absolute",
                left: -30,
                top: 28,
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "#CDEB6C",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: -8,
                top: 40,
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: "#F2A100",
              }}
            />
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              alignSelf: "flex-start",
              backgroundColor: c.ink,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Icon name="clock" size={13} color={c.white} />
            <T variant="tiny" color={c.white}>
              Due in 7 days
            </T>
          </View>

          <T variant="label" style={{ marginTop: 4 }}>
            December maintenance
          </T>
          <T variant="title" style={{ fontSize: 42, lineHeight: 46, letterSpacing: -1.5 }}>
            ₹4,250
          </T>

          <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
            <Btn label="Pay now" icon="arrowUpRight" onPress={() => nav.go({ name: "bill" })} style={{ minHeight: 46 }} />
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
          {weekDays.map((day) => (
            <View
              key={day.label + day.date}
              style={{
                flex: 1,
                backgroundColor: day.on ? c.ink : c.white,
                borderRadius: 18,
                paddingVertical: 9,
                alignItems: "center",
                gap: 1,
              }}
            >
              <T variant="tiny" color={day.on ? "#CFC9BA" : c.muted}>
                {day.label}
              </T>
              <T variant="label" color={day.on ? c.white : c.ink} style={{ fontSize: 15 }}>
                {day.date}
              </T>
              {day.dot ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.orange }} /> : null}
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 10, columnGap: 8, marginTop: 12 }}>
          {quick.map((item) => (
            <Pressable
              key={item.label}
              onPress={() => nav.go(item.screen)}
              style={{ width: "23%", flexGrow: 1, alignItems: "center", gap: 7 }}
            >
              <View
                style={{
                  width: "100%",
                  backgroundColor: c.white,
                  borderRadius: 18,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Tile name={item.icon} bg={item.bg} size={44} />
              </View>
              <T variant="tiny">{item.label}</T>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Pressable
            onPress={() => nav.go({ name: "complaints" })}
            style={{ flex: 1, backgroundColor: c.lavender, borderRadius: 22, padding: 14, gap: 5 }}
          >
            <Pill style={{ paddingVertical: 3 }}>In progress</Pill>
            <T variant="h3" style={{ marginTop: 3, lineHeight: 20 }}>
              Kitchen sink{"\n"}leak
            </T>
            <T variant="small">Plumber today, 4 PM</T>
          </Pressable>
          <Pressable
            onPress={() => nav.go({ name: "events" })}
            style={{ flex: 1, backgroundColor: c.lime, borderRadius: 22, padding: 14, gap: 5 }}
          >
            <Pill style={{ paddingVertical: 3 }}>19 Dec</Pill>
            <T variant="h3" style={{ marginTop: 3, lineHeight: 20 }}>
              Winter carnival
            </T>
            <T variant="small">Lawn, 5 PM</T>
          </Pressable>
        </View>

        <Pressable
          onPress={() => nav.go({ name: "notifications" })}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            backgroundColor: c.white,
            borderRadius: 20,
            padding: 12,
            marginTop: 12,
          }}
        >
          <Tile name="droplet" bg={c.sky} size={42} />
          <View style={{ flex: 1 }}>
            <T variant="label">Water off tomorrow</T>
            <T variant="small" color={c.muted}>
              Tower B, 10 AM to 1 PM
            </T>
          </View>
          <Icon name="chevronRight" size={18} color={c.muted} />
        </Pressable>
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

const profileRows = [
  { label: "My flats", meta: "2 societies, 3 flats", icon: "building" as const, bg: c.orange, screen: { name: "flats" as const } },
  { label: "Family members", meta: "Arjun, Meera", icon: "users" as const, bg: c.lavender, screen: { name: "family" as const } },
  { label: "Payment history", meta: "Receipts and refunds", icon: "receipt" as const, bg: c.lime, screen: { name: "payments" as const } },
  { label: "Settings", meta: "Alerts, language, privacy", icon: "sun" as const, bg: c.sky, screen: { name: "settings" as const } },
  { label: "Help and support", meta: "Questions and contact", icon: "help" as const, bg: c.sun, screen: { name: "help" as const } },
  { label: "Admin app", meta: "Committee tools and society office", icon: "grid" as const, bg: c.sky, screen: { name: "adminLogin" as const } },
  { label: "Super Admin app", meta: "Platform communities and plans", icon: "shield" as const, bg: c.ink, screen: { name: "superLogin" as const } },
];

export function ProfileScreen() {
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
        <T variant="h1">Profile</T>
        <IconButton name="sun" onPress={() => nav.go({ name: "settings" })} />
      </View>

      <Scroll>
        <View
          style={{
            backgroundColor: c.ink,
            borderRadius: 24,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          <Avatar initials="PS" size={58} />
          <View style={{ gap: 2 }}>
            <T variant="h2" color={c.white}>
              {session.name}
            </T>
            <T variant="small" color="#CFC9BA">
              {session.phone}
            </T>
            <T variant="small" color="#CFC9BA">
              priya@example.com
            </T>
          </View>
        </View>

        <View style={{ gap: 8, marginTop: 14 }}>
          {profileRows.map((row) => (
            <Pressable
              key={row.label}
              onPress={() => nav.go(row.screen)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name={row.icon} bg={row.bg} />
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="label">{row.label}</T>
                <T variant="small" color={c.muted}>
                  {row.meta}
                </T>
              </View>
              <Icon name="chevronRight" size={18} color={c.muted} />
            </Pressable>
          ))}
        </View>
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

export function FlatsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 10,
        }}
      >
        <IconButton name="chevronLeft" size={44} onPress={() => nav.back()} />
        <T variant="h2" style={{ flex: 1, textAlign: "center" }}>
          My flats
        </T>
        <View style={{ width: 44 }} />
      </View>

      <Scroll bottomSpace={24}>
        <View style={{ gap: 10 }}>
          {flats.map((flat) => (
            <View key={flat.id} style={{ backgroundColor: flat.bg, borderRadius: 24, padding: 16, gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Pill style={{ backgroundColor: c.ink }}>{flat.label}</Pill>
                <Icon name="arrowUpRight" size={18} color={c.ink} />
              </View>
              <T variant="title" style={{ fontSize: 40, lineHeight: 44, marginTop: 4 }}>
                {flat.id}
              </T>
              {flat.lines.map((line) => (
                <T key={line} variant="small" style={{ fontFamily: f.semi }}>
                  {line}
                </T>
              ))}
            </View>
          ))}
        </View>

        <View style={{ marginTop: 22, gap: 10 }}>
          <Btn label="Request to add a flat" icon="plus" />
          <T variant="small" color={c.muted} center>
            The apartment admin approves every request.
          </T>
        </View>
      </Scroll>
    </Screen>
  );
}

export function NotificationsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 6,
        }}
      >
        <IconButton name="chevronLeft" size={44} onPress={() => nav.back()} />
        <T variant="h2" style={{ flex: 1, textAlign: "center" }}>
          Notifications
        </T>
        <IconButton name="check" size={44} bg={c.white} />
      </View>

      <Scroll bottomSpace={24}>
        {(["Today", "Earlier"] as const).map((group) => (
          <View key={group} style={{ marginTop: 10 }}>
            <T variant="h2" style={{ marginBottom: 8 }}>
              {group}
            </T>
            <View style={{ gap: 8 }}>
              {notifications
                .filter((item) => item.group === group)
                .map((item) => (
                  <View
                    key={item.title + item.time}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      backgroundColor: c.white,
                      borderRadius: 20,
                      padding: 12,
                    }}
                  >
                    <Tile name={item.icon} bg={item.tone} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <T variant="label">{item.title}</T>
                      <T variant="small" color={c.muted}>
                        {item.text}
                      </T>
                    </View>
                    <T variant="small" color={c.muted}>
                      {item.time}
                    </T>
                  </View>
                ))}
            </View>
          </View>
        ))}
      </Scroll>
    </Screen>
  );
}
