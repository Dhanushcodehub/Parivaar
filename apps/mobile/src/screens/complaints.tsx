import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { complaints, statusTone } from "../data";
import { Icon } from "../icons";
import { useNav } from "../nav";
import { c, f } from "../theme";
import { AppBar, Btn, BottomBar, Card, IconButton, Pill, Screen, Scroll, T, Tile } from "../ui";

const filters = ["All", "In progress", "Under review", "Resolved"];

export function ComplaintsScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState("All");
  const list = complaints.filter((item) => filter === "All" || item.status === filter);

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
        <View>
          <T variant="h1">Complaints</T>
          <T variant="small" color={c.muted}>
            B-402 · Green Meadows
          </T>
        </View>
        <IconButton name="plus" bg={c.orange} onPress={() => nav.go({ name: "newComplaint" })} />
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {filters.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={{
                backgroundColor: filter === item ? c.ink : c.white,
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 9,
              }}
            >
              <T variant="tiny" color={filter === item ? c.white : c.ink}>
                {item}
              </T>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Scroll>
        <View style={{ gap: 8 }}>
          {list.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => nav.go({ name: "complaint", id: item.id })}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: c.white,
                borderRadius: 20,
                padding: 12,
              }}
            >
              <Tile name="wrench" bg={c.lavender} />
              <View style={{ flex: 1, gap: 3 }}>
                <T variant="label">{item.title}</T>
                <T variant="small" color={c.muted}>
                  {item.id} · {item.category}
                </T>
                <Pill
                  bg={statusTone[item.status]?.bg ?? c.line}
                  color={statusTone[item.status]?.color ?? c.ink}
                  style={{ paddingVertical: 2 }}
                >
                  {item.status}
                </Pill>
              </View>
              <Icon name="chevronRight" size={18} color={c.muted} />
            </Pressable>
          ))}
          {list.length === 0 ? (
            <Card style={{ alignItems: "center", gap: 8 }}>
              <Tile name="check" bg={c.lime} />
              <T variant="label">Nothing here</T>
              <T variant="small" color={c.muted}>
                No complaint has this status.
              </T>
            </Card>
          ) : null}
        </View>
      </Scroll>

      <BottomBar />
    </Screen>
  );
}

const categories = ["Plumbing", "Electrical", "Lift", "Security", "Parking", "Other"];

export function NewComplaintScreen() {
  const nav = useNav();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [detail, setDetail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <AppBar title="Raise a complaint" onBack={() => nav.back()} />

        {sent ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 10 }}>
            <Tile name="check" bg={c.lime} size={72} radiusValue={24} iconSize={32} />
            <T variant="title" center style={{ fontSize: 28 }}>
              Complaint sent
            </T>
            <T variant="small" color={c.muted} center>
              {title || "Your complaint"} is with the committee. You get an update on WhatsApp.
            </T>
            <Btn
              label="See my complaints"
              onPress={() => nav.go({ name: "complaints" })}
              style={{ alignSelf: "stretch", marginTop: 12 }}
            />
            <Btn
              label="Raise another"
              variant="outline"
              onPress={() => {
                setSent(false);
                setTitle("");
                setDetail("");
              }}
              style={{ alignSelf: "stretch" }}
            />
          </View>
        ) : (
          <Scroll bottomSpace={24}>
            <View style={{ gap: 12 }}>
              <T variant="label">What is the problem?</T>
              <View style={styles.input}>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Kitchen sink leak"
                  placeholderTextColor="#9A968C"
                  style={styles.inputText}
                />
              </View>

              <T variant="label">Category</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {categories.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={{
                      backgroundColor: category === item ? c.ink : c.white,
                      borderRadius: 999,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                    }}
                  >
                    <T variant="tiny" color={category === item ? c.white : c.ink}>
                      {item}
                    </T>
                  </Pressable>
                ))}
              </View>

              <T variant="label">Add detail</T>
              <View style={[styles.input, { minHeight: 110 }]}>
                <TextInput
                  value={detail}
                  onChangeText={setDetail}
                  placeholder="Water collects under the kitchen counter when the tap runs."
                  placeholderTextColor="#9A968C"
                  multiline
                  style={[styles.inputText, { minHeight: 90, textAlignVertical: "top" }]}
                />
              </View>

              <T variant="label">Photo</T>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[c.lavender, c.sky].map((bg) => (
                  <View
                    key={bg}
                    style={{
                      flex: 1,
                      height: 88,
                      borderRadius: 18,
                      backgroundColor: bg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="camera" size={22} color={c.ink} />
                  </View>
                ))}
                <View
                  style={{
                    flex: 1,
                    height: 88,
                    borderRadius: 18,
                    backgroundColor: c.white,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="plus" size={22} color={c.ink} />
                </View>
              </View>

              <Btn label="Send complaint" icon="arrowUpRight" onPress={() => setSent(true)} style={{ marginTop: 4 }} />
            </View>
          </Scroll>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const steps = [
  { title: "Submitted", note: "You · 18 Dec, 09:12" },
  { title: "Under review", note: "Asha Rao · 18 Dec, 10:05" },
  { title: "Assigned", note: "Ramesh (Plumber) · 18 Dec, 11:20" },
  { title: "In progress", note: "Plumber today, 4 PM" },
  { title: "Resolved", note: "Waiting for the worker" },
];

export function ComplaintDetailScreen({ id }: { id: string }) {
  const nav = useNav();
  const complaint = complaints.find((item) => item.id === id) ?? (complaints[0] as (typeof complaints)[number]);
  const tone = statusTone[complaint.status] ?? { bg: c.line, color: c.ink };

  return (
    <Screen>
      <AppBar title={complaint.id} onBack={() => nav.back()} />
      <Scroll bottomSpace={24}>
        <View style={{ gap: 8 }}>
          <Pill bg={tone.bg} color={tone.color}>
            {complaint.status}
          </Pill>
          <T variant="title" style={{ fontSize: 30, letterSpacing: -0.6 }}>
            {complaint.title}
          </T>
          <T variant="small" color={c.muted}>
            {complaint.category} · {complaint.flat} · {complaint.raised}
          </T>
        </View>

        <Card style={{ marginTop: 14, gap: 0 }}>
          <T variant="h3" style={{ marginBottom: 12 }}>
            Progress
          </T>
          {steps.map((step, index) => (
            <View key={step.title} style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ alignItems: "center", width: 12 }}>
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: index < 4 ? c.orange : c.line,
                    marginTop: 4,
                  }}
                />
                {index < steps.length - 1 ? <View style={{ width: 1, flex: 1, backgroundColor: c.line }} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: 16 }}>
                <T variant="label">{step.title}</T>
                <T variant="small" color={c.muted}>
                  {step.note}
                </T>
              </View>
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: 10, gap: 8 }}>
          <T variant="h3">What you reported</T>
          <T variant="body" color={c.muted}>
            The sink pipe under the kitchen counter leaks when the tap runs. Water collects in the
            cabinet below.
          </T>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={{ flex: 1, height: 84, borderRadius: 16, backgroundColor: c.lavender }} />
            <View style={{ flex: 1, height: 84, borderRadius: 16, backgroundColor: c.sky }} />
          </View>
        </Card>

        <Card style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Tile name="user" bg={c.sun} />
          <View style={{ flex: 1 }}>
            <T variant="label">{complaint.assigned}</T>
            <T variant="small" color={c.muted}>
              Assigned by the committee
            </T>
          </View>
          <IconButton name="phone" size={40} />
        </Card>

        <Btn label="Add a note" variant="outline" style={{ marginTop: 12 }} />
      </Scroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: c.white,
    borderRadius: 18,
    paddingHorizontal: 16,
  },
  inputText: {
    fontFamily: f.semi,
    fontSize: 15,
    color: c.ink,
    paddingVertical: 14,
  },
});
