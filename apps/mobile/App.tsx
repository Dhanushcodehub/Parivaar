import {
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";
import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";

import { NavContext } from "./src/nav";
import { HelpScreen, SettingsScreen } from "./src/screens/account";
import { OnboardingScreen, SignInScreen, SplashScreen, VerifyScreen } from "./src/screens/auth";
import {
  ComplaintDetailScreen,
  ComplaintsScreen,
  NewComplaintScreen,
} from "./src/screens/complaints";
import { DocumentsScreen, EventsScreen, FamilyScreen, VisitorsScreen, WorkersScreen } from "./src/screens/community";
import { FlatsScreen, HomeScreen, NotificationsScreen, ProfileScreen } from "./src/screens/home";
import { BillScreen, PaymentsScreen } from "./src/screens/money";
import { c } from "./src/theme";
import type { Screen } from "./src/types";

export default function App() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  const [screen, setScreen] = useState<Screen>({ name: "splash" });
  const [history, setHistory] = useState<Screen[]>([]);

  const go = useCallback(
    (next: Screen) => {
      setHistory((stack) => [...stack, screen]);
      setScreen(next);
    },
    [screen],
  );

  const back = useCallback(() => {
    setHistory((stack) => {
      const last = stack[stack.length - 1];
      if (!last) return stack;
      setScreen(last);
      return stack.slice(0, -1);
    });
  }, []);

  const tab = useCallback((next: Screen) => {
    setHistory([]);
    setScreen(next);
  }, []);

  const nav = useMemo(() => ({ screen, go, back, tab }), [screen, go, back, tab]);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: c.cream }} />;
  }

  return (
    <NavContext.Provider value={nav}>
      {screen.name === "splash" ? <SplashScreen /> : null}
      {screen.name === "signin" ? <SignInScreen /> : null}
      {screen.name === "onboarding" ? <OnboardingScreen /> : null}
      {screen.name === "verify" ? <VerifyScreen email={screen.email} /> : null}
      {screen.name === "home" ? <HomeScreen /> : null}
      {screen.name === "profile" ? <ProfileScreen /> : null}
      {screen.name === "flats" ? <FlatsScreen /> : null}
      {screen.name === "notifications" ? <NotificationsScreen /> : null}
      {screen.name === "complaints" ? <ComplaintsScreen /> : null}
      {screen.name === "newComplaint" ? <NewComplaintScreen /> : null}
      {screen.name === "complaint" ? <ComplaintDetailScreen id={screen.id} /> : null}
      {screen.name === "bill" ? <BillScreen /> : null}
      {screen.name === "payments" ? <PaymentsScreen /> : null}
      {screen.name === "events" ? <EventsScreen /> : null}
      {screen.name === "workers" ? <WorkersScreen /> : null}
      {screen.name === "documents" ? <DocumentsScreen /> : null}
      {screen.name === "visitors" ? <VisitorsScreen /> : null}
      {screen.name === "family" ? <FamilyScreen /> : null}
      {screen.name === "settings" ? <SettingsScreen /> : null}
      {screen.name === "help" ? <HelpScreen /> : null}
    </NavContext.Provider>
  );
}
