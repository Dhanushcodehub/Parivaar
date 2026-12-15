export type Screen =
  | { name: "splash" }
  | { name: "signin" }
  | { name: "onboarding" }
  | { name: "verify"; email: string }
  | { name: "home" }
  | { name: "profile" }
  | { name: "flats" }
  | { name: "notifications" }
  | { name: "complaints" }
  | { name: "newComplaint" }
  | { name: "complaint"; id: string }
  | { name: "bill" }
  | { name: "payments" }
  | { name: "events" }
  | { name: "workers" }
  | { name: "documents" }
  | { name: "visitors" }
  | { name: "family" }
  | { name: "settings" }
  | { name: "help" };

export type Nav = {
  screen: Screen;
  go: (screen: Screen) => void;
  back: () => void;
  tab: (screen: Screen) => void;
};

export type Session = {
  name: string;
  phone: string;
  flat: string;
  apartment: string;
};
