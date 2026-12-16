import Svg, { Circle, Path, Rect } from "react-native-svg";

import { c } from "./theme";

export type IconName =
  | "home"
  | "wrench"
  | "receipt"
  | "users"
  | "user"
  | "bell"
  | "search"
  | "calendar"
  | "file"
  | "droplet"
  | "clock"
  | "phone"
  | "camera"
  | "sun"
  | "lock"
  | "star"
  | "chevronRight"
  | "chevronDown"
  | "chevronLeft"
  | "arrowUpRight"
  | "plus"
  | "check"
  | "x"
  | "logout"
  | "building"
  | "settings"
  | "help"
  | "shield"
  | "download"
  | "megaphone"
  | "car"
  | "wallet"
  | "key"
  | "scan"
  | "ticket"
  | "package"
  | "grid"
  | "dumbbell"
  | "waves"
  | "edit"
  | "send"
  | "eye"
  | "chart"
  | "book";

const paths: Record<IconName, string> = {
  home: "M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M9.5 21v-6h5v6",
  wrench: "M14.5 6.5a4 4 0 0 0 5 5L9 22l-2-2 9.5-9.5a4 4 0 0 1 0-5.5 4 4 0 0 1 5-1L17.5 8",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h3",
  users:
    "M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19M9 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 19v-1.5a4 4 0 0 0-3-3.87M16 2.63a4 4 0 0 1 0 7.75",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10.3 21a2 2 0 0 0 3.4 0",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.35-4.35",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 13h8M8 17h8",
  droplet: "M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0L12 2.7Z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2",
  phone:
    "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z",
  camera:
    "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2ZM7 11V7a5 5 0 0 1 10 0v4",
  star: "m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z",
  chevronRight: "m9 18 6-6-6-6",
  chevronDown: "m6 9 6 6 6-6",
  chevronLeft: "m15 18-6-6 6-6",
  arrowUpRight: "M7 17 17 7M9 7h8v8",
  plus: "M12 5v14M5 12h14",
  check: "m20 6-11 11-5-5",
  x: "M18 6 6 18M6 6l12 12",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  building: "M6 22V2h9v20M15 8h4a1 1 0 0 1 1 1v13M2 22h20M9 6h3M9 10h3M9 14h3M9 18h3",
  settings:
    "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  megaphone: "m3 11 18-5v12L3 13v-2ZM11.6 16.8a3 3 0 1 1-5.8-1.6",
  car: "M19 17h2l-2-8H5l-2 8h2M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M7 17h8M3 9V5h18v4",
  wallet: "M20 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2M22 10h-6a2 2 0 0 0 0 4h6v-4ZM18 6V4a2 2 0 0 0-2-2H4",
  key: "M21 2 13 10M16 7l3 3M11 13a5 5 0 1 1-8 7 5 5 0 0 1 8-7Z",
  scan: "M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4",
  ticket: "M2 9a3 3 0 0 1 0 6v3h20v-3a3 3 0 0 1 0-6V6H2v3ZM9 6v12",
  package: "M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  dumbbell: "M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8",
  waves: "M2 6c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4Z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  chart: "M3 3v18h18M7 16v-4M12 16V8M17 16v-7",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z",
};

export function Icon({
  name,
  size = 20,
  color = c.ink,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name]}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** The three-tower illustration from the splash and login screens. */
export function Buildings({ width = 300, height = 240 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 300 240">
      <Circle cx="232" cy="52" r="30" fill="#F2A100" />
      <Rect x="30" y="80" width="70" height="140" rx="14" fill="#B7A5FF" />
      {[98, 130, 162].map((y) =>
        [44, 70].map((x) => <Rect key={`l${x}${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <Rect x="105" y="35" width="85" height="185" rx="14" fill="#FF6A33" />
      {[53, 85, 117, 149, 181].map((y) =>
        [119, 160].map((x) => <Rect key={`o${x}${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <Rect x="195" y="100" width="75" height="120" rx="14" fill="#141414" />
      {[118, 150, 182].map((y) =>
        [209, 240].map((x) => <Rect key={`i${x}${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <Circle cx="46" cy="212" r="22" fill="#85AB1C" />
      <Circle cx="262" cy="214" r="18" fill="#5E8CE0" />
      <Rect x="10" y="218" width="280" height="6" rx="3" fill="#141414" />
    </Svg>
  );
}
