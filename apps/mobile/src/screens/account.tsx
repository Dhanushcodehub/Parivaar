import { View } from "react-native";

import { signOut } from "../auth";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c } from "../theme";
import { AppBar, Btn, Card, Pill, Screen, Scroll, T, Tile } from "../ui";

const settingsRows = [
  { label: "Push alerts", value: "On", on: true },
  { label: "WhatsApp updates", value: "On", on: true },
  { label: "Language", value: "English", on: false },
  { label: "Show my number to neighbours", value: "Off", on: false },
  { label: "Privacy", value: "Only my flat", on: false },
];

export function SettingsScreen() {
  const nav = useNav();
  return (
    <Screen>
      <AppBar title="Settings" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ padding: 8 }}>
          {settingsRows.map((row, index) => (
            <View
              key={row.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                paddingHorizontal: 8,
                paddingVertical: 14,
                borderBottomWidth: index === settingsRows.length - 1 ? 0 : 1,
                borderBottomColor: c.soft,
              }}
            >
              <T variant="body" style={{ flex: 1, fontFamily: "PlusJakartaSans_600SemiBold" }}>
                {row.label}
              </T>
              <Pill bg={row.on ? c.lime : c.line} color={c.ink}>
                {row.value}
              </Pill>
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: 10, gap: 6 }}>
          <T variant="h3">Account</T>
          <T variant="small" color={c.muted}>
            Username, email and phone come from your account.
          </T>
          <Btn label="View profile" variant="outline" onPress={() => nav.go({ name: "profile" })} />
        </Card>

        <Btn
          label="Sign out"
          variant="outline"
          icon="logout"
          onPress={() => {
            void signOut();
            nav.tab({ name: "signin" });
          }}
          style={{ marginTop: 14 }}
        />
      </Scroll>
    </Screen>
  );
}

export function HelpScreen() {
  const nav = useNav();
  const faqs = [
    ["How do I pay maintenance?", "Open Maintenance, then Pay now. UPI, card and net banking work."],
    ["Who approves my flat request?", "The apartment admin approves every request. You get a notification."],
    ["How do I track a complaint?", "Open Complaints. Each complaint shows its status and who is assigned."],
  ];

  return (
    <Screen>
      <AppBar title="Help and support" onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <Card style={{ backgroundColor: c.ink, gap: 6 }}>
          <Tile name="help" bg={c.orange} />
          <T variant="h2" color={c.white} style={{ marginTop: 6 }}>
            Talk to your committee
          </T>
          <T variant="small" color="#CFC9BA">
            Asha Rao, President · Green Meadows
          </T>
          <Btn label="Call the committee" icon="phone" style={{ marginTop: 8, minHeight: 46 }} />
        </Card>

        <T variant="h3" style={{ marginTop: 16, marginBottom: 8 }}>
          Common questions
        </T>
        <View style={{ gap: 8 }}>
          {faqs.map(([question, answer]) => (
            <View
              key={question}
              style={{
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 14,
                gap: 4,
              }}
            >
              <T variant="label">{question}</T>
              <T variant="small" color={c.muted}>
                {answer}
              </T>
            </View>
          ))}
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginTop: 16,
          }}
        >
          <Icon name="shield" size={16} color={c.muted} />
          <T variant="small" color={c.muted}>
            Your complaint stays inside Green Meadows.
          </T>
        </View>
      </Scroll>
    </Screen>
  );
}
