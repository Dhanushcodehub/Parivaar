import type { ReactNode } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Icon, type IconName } from "./icons";
import { useNav } from "./nav";
import { c, f, radius } from "./theme";
import type { Screen } from "./types";

type Variant = "hero" | "title" | "h1" | "h2" | "h3" | "body" | "small" | "tiny" | "label" | "button";

const fonts: Record<Variant, { fontFamily: string; fontSize: number; lineHeight: number }> = {
  hero: { fontFamily: f.h8, fontSize: 52, lineHeight: 54 },
  title: { fontFamily: f.h8, fontSize: 34, lineHeight: 38 },
  h1: { fontFamily: f.h, fontSize: 28, lineHeight: 32 },
  h2: { fontFamily: f.h, fontSize: 22, lineHeight: 26 },
  h3: { fontFamily: f.h, fontSize: 18, lineHeight: 22 },
  body: { fontFamily: f.body, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: f.body, fontSize: 12.5, lineHeight: 17 },
  tiny: { fontFamily: f.semi, fontSize: 11, lineHeight: 14 },
  label: { fontFamily: f.bold, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: f.bold, fontSize: 15, lineHeight: 20 },
};

export function T({
  children,
  variant = "body",
  color = c.ink,
  style,
  numberOfLines,
  center,
}: {
  children: ReactNode;
  variant?: Variant;
  color?: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  center?: boolean;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[fonts[variant], { color, textAlign: center ? "center" : "left" }, style]}
    >
      {children}
    </Text>
  );
}

export function Screen({ children, bg = c.cream }: { children: ReactNode; bg?: string }) {
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: bg }]}>
      <StatusBar barStyle="dark-content" />
      {children}
    </SafeAreaView>
  );
}

export function Scroll({
  children,
  style,
  bottomSpace = 118,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bottomSpace?: number;
}) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scroll, { paddingBottom: bottomSpace }, style]}
    >
      {children}
    </ScrollView>
  );
}

export function Card({
  children,
  style,
  bg = c.white,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bg?: string;
}) {
  return <View style={[styles.card, { backgroundColor: bg }, style]}>{children}</View>;
}

export function Btn({
  label,
  onPress,
  variant = "ink",
  icon,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "ink" | "orange" | "outline";
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = variant === "orange" ? c.orange : variant === "outline" ? "transparent" : c.ink;
  const color = variant === "ink" ? c.white : c.ink;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: c.ink,
          opacity: pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      <T variant="button" color={color}>
        {label}
      </T>
      {icon ? <Icon name={icon} size={18} color={color} /> : null}
    </Pressable>
  );
}

export function Pill({
  children,
  bg = c.ink,
  color = c.white,
  style,
}: {
  children: ReactNode;
  bg?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      <T variant="tiny" color={color}>
        {children}
      </T>
    </View>
  );
}

export function Tile({
  name,
  bg = c.soft,
  color = c.ink,
  size = 46,
  radiusValue = 16,
  iconSize,
}: {
  name: IconName;
  bg?: string;
  color?: string;
  size?: number;
  radiusValue?: number;
  iconSize?: number;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radiusValue,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={name} size={iconSize ?? Math.round(size * 0.44)} color={color} />
    </View>
  );
}

export function Avatar({
  initials,
  bg = c.sun,
  size = 48,
  color = c.ink,
}: {
  initials: string;
  bg?: string;
  size?: number;
  color?: string;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <T variant="label" color={color} style={{ fontSize: size * 0.3 }}>
        {initials}
      </T>
    </View>
  );
}

export function IconButton({
  name,
  onPress,
  bg = c.white,
  color = c.ink,
  size = 46,
  iconSize = 20,
}: {
  name: IconName;
  onPress?: () => void;
  bg?: string;
  color?: string;
  size?: number;
  iconSize?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: 999,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Icon name={name} size={iconSize} color={color} />
    </Pressable>
  );
}

export function AppBar({
  title,
  right,
  onBack,
}: {
  title: string;
  right?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <View style={styles.appbar}>
      {onBack ? <IconButton name="chevronLeft" onPress={onBack} size={44} /> : <View style={{ width: 44 }} />}
      <T variant="h2" style={{ flex: 1, textAlign: "center" }} numberOfLines={1}>
        {title}
      </T>
      <View style={{ width: 44, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}

export function Chevron() {
  return <Icon name="chevronRight" size={18} color={c.muted} />;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: c.line }} />;
}

export function Chips({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {items.map((item) => {
        const on = value === item;
        return (
          <Pressable
            key={item}
            onPress={() => onChange(item)}
            style={{
              backgroundColor: on ? c.ink : c.white,
              borderRadius: radius.pill,
              paddingHorizontal: 14,
              paddingVertical: 9,
            }}
          >
            <T variant="tiny" color={on ? c.white : c.ink}>
              {item}
            </T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
}: {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
}) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <T variant="label">{label}</T> : null}
      <View style={[styles.input, multiline ? { minHeight: 96 } : null]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9A968C"
          keyboardType={keyboardType}
          multiline={multiline}
          style={[styles.inputText, multiline ? { minHeight: 76, textAlignVertical: "top" } : null]}
        />
      </View>
    </View>
  );
}

export function ListRow({
  icon,
  bg = c.soft,
  avatar,
  title,
  meta,
  right,
  onPress,
}: {
  icon?: IconName;
  bg?: string;
  avatar?: string;
  title: string;
  meta?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: c.white,
        borderRadius: 20,
        padding: 12,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {avatar ? <Avatar initials={avatar} bg={bg} size={46} /> : <Tile name={icon ?? "file"} bg={bg} />}
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="label">{title}</T>
        {meta ? (
          <T variant="small" color={c.muted}>
            {meta}
          </T>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

export function Stat({ value, label, tone = c.white }: { value: string; label: string; tone?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: tone, borderRadius: 20, padding: 12, gap: 3 }}>
      <T variant="h2">{value}</T>
      <T variant="small" color={c.muted}>
        {label}
      </T>
    </View>
  );
}

const tabs: { screen: Screen; icon: IconName; label: string }[] = [
  { screen: { name: "home" }, icon: "home", label: "Home" },
  { screen: { name: "complaints" }, icon: "wrench", label: "Complaints" },
  { screen: { name: "bill" }, icon: "receipt", label: "Maintenance" },
  { screen: { name: "events" }, icon: "users", label: "Events" },
  { screen: { name: "profile" }, icon: "user", label: "Profile" },
];

export function BottomBar() {
  const nav = useNav();
  return (
    <View style={styles.barWrap} pointerEvents="box-none">
      <View style={styles.bar}>
        {tabs.map((tab) => {
          const on = nav.screen.name === tab.screen.name;
          return (
            <Pressable
              key={tab.screen.name}
              onPress={() => nav.tab(tab.screen)}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              style={[styles.barBtn, on && { backgroundColor: c.orange }]}
            >
              <Icon name={tab.icon} size={22} color={on ? c.ink : c.white} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  input: {
    backgroundColor: c.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    minHeight: 52,
    justifyContent: "center",
  },
  inputText: {
    fontFamily: f.semi,
    fontSize: 15,
    color: c.ink,
    paddingVertical: 14,
  },
  scroll: { paddingHorizontal: 20, paddingTop: 6 },
  card: { borderRadius: radius.card, padding: 16 },
  btn: {
    minHeight: 52,
    borderRadius: radius.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
  },
  pill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  appbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  barWrap: { position: "absolute", left: 0, right: 0, bottom: 16, alignItems: "center" },
  bar: {
    width: "88%",
    maxWidth: 390,
    backgroundColor: c.ink,
    borderRadius: radius.pill,
    padding: 7,
    flexDirection: "row",
    justifyContent: "space-between",
    shadowColor: "#141414",
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  barBtn: {
    width: 54,
    height: 48,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
