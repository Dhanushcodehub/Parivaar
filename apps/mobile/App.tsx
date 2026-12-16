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

import {
  AdminAnnounceScreen,
  AdminApproveScreen,
  AdminBillingScreen,
  AdminBookingsScreen,
  AdminCommitteeScreen,
  AdminComplaintScreen,
  AdminComplaintsScreen,
  AdminDocumentsScreen,
  AdminEssentialsScreen,
  AdminEventsScreen,
  AdminInviteScreen,
  AdminLoginScreen,
  AdminLostFoundScreen,
  AdminMoreScreen,
  AdminOverviewScreen,
  AdminParcelsScreen,
  AdminPaymentsScreen,
  AdminReportsScreen,
  AdminResidentsScreen,
  AdminRolesScreen,
  AdminSettingsScreen,
  AdminStaffScreen,
  AdminTowersScreen,
  AdminWorkersScreen,
} from "./src/screens/admin";
import { HelpScreen, SettingsScreen } from "./src/screens/account";
import { ActivitiesScreen, AmenitiesScreen, BookSlotScreen, CourtsScreen, GuestRoomScreen } from "./src/screens/amenities";
import { OnboardingScreen, SignInScreen, SplashScreen, VerifyScreen } from "./src/screens/auth";
import {
  ComplaintDetailScreen,
  ComplaintsScreen,
  NewComplaintScreen,
} from "./src/screens/complaints";
import {
  DocumentsScreen,
  EventDetailScreen,
  EventsScreen,
  FamilyScreen,
  VisitorsScreen,
  WorkerDetailScreen,
  WorkersScreen,
} from "./src/screens/community";
import { DailyHelpScreen, StaffAttendanceScreen, StaffFeedbackScreen, StaffSalaryScreen } from "./src/screens/dailyhelp";
import {
  EssentialTrackingScreen,
  EssentialsScreen,
  NewSubscriptionScreen,
  PauseDeliveryScreen,
} from "./src/screens/essentials";
import { FlatsScreen, HomeScreen, NotificationsScreen, ProfileScreen } from "./src/screens/home";
import { LostFoundItemScreen, LostFoundScreen, ReportFoundScreen, ReportLostScreen } from "./src/screens/lostfound";
import { BillScreen, CheckoutScreen, PaymentsScreen } from "./src/screens/money";
import { ParcelRecordScreen, ParcelScreen, ParcelVerifyScreen } from "./src/screens/parcels";
import {
  SuperAdminsScreen,
  SuperApartmentsScreen,
  SuperAuditScreen,
  SuperCreateCommunityScreen,
  SuperLoginScreen,
  SuperMoreScreen,
  SuperOverviewScreen,
  SuperPlansScreen,
  SuperReportsScreen,
  SuperSettingsScreen,
  SuperSupportScreen,
  SuperUsersScreen,
  SuperWorkersScreen,
} from "./src/screens/superadmin";
import { NavContext } from "./src/nav";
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
      {screen.name === "checkout" ? <CheckoutScreen /> : null}
      {screen.name === "payments" ? <PaymentsScreen /> : null}
      {screen.name === "events" ? <EventsScreen /> : null}
      {screen.name === "eventDetail" ? <EventDetailScreen title={screen.title} /> : null}
      {screen.name === "workers" ? <WorkersScreen /> : null}
      {screen.name === "workerDetail" ? <WorkerDetailScreen name={screen.worker} /> : null}
      {screen.name === "documents" ? <DocumentsScreen /> : null}
      {screen.name === "visitors" ? <VisitorsScreen /> : null}
      {screen.name === "family" ? <FamilyScreen /> : null}
      {screen.name === "settings" ? <SettingsScreen /> : null}
      {screen.name === "help" ? <HelpScreen /> : null}
      {screen.name === "amenities" ? <AmenitiesScreen /> : null}
      {screen.name === "bookSlot" ? <BookSlotScreen /> : null}
      {screen.name === "courts" ? <CourtsScreen /> : null}
      {screen.name === "guestRoom" ? <GuestRoomScreen /> : null}
      {screen.name === "activities" ? <ActivitiesScreen /> : null}
      {screen.name === "dailyHelp" ? <DailyHelpScreen /> : null}
      {screen.name === "staffAttendance" ? <StaffAttendanceScreen /> : null}
      {screen.name === "staffSalary" ? <StaffSalaryScreen /> : null}
      {screen.name === "staffFeedback" ? <StaffFeedbackScreen /> : null}
      {screen.name === "parcel" ? <ParcelScreen /> : null}
      {screen.name === "parcelRecord" ? <ParcelRecordScreen /> : null}
      {screen.name === "parcelVerify" ? <ParcelVerifyScreen /> : null}
      {screen.name === "essentials" ? <EssentialsScreen /> : null}
      {screen.name === "newSubscription" ? <NewSubscriptionScreen /> : null}
      {screen.name === "pauseDelivery" ? <PauseDeliveryScreen /> : null}
      {screen.name === "essentialTracking" ? <EssentialTrackingScreen /> : null}
      {screen.name === "lostFound" ? <LostFoundScreen /> : null}
      {screen.name === "reportLost" ? <ReportLostScreen /> : null}
      {screen.name === "reportFound" ? <ReportFoundScreen /> : null}
      {screen.name === "lostFoundItem" ? <LostFoundItemScreen id={screen.id} /> : null}
      {screen.name === "adminLogin" ? <AdminLoginScreen /> : null}
      {screen.name === "adminOverview" ? <AdminOverviewScreen /> : null}
      {screen.name === "adminComplaints" ? <AdminComplaintsScreen /> : null}
      {screen.name === "adminComplaint" ? <AdminComplaintScreen id={screen.id} /> : null}
      {screen.name === "adminResidents" ? <AdminResidentsScreen /> : null}
      {screen.name === "adminApprove" ? <AdminApproveScreen /> : null}
      {screen.name === "adminTowers" ? <AdminTowersScreen /> : null}
      {screen.name === "adminInvite" ? <AdminInviteScreen /> : null}
      {screen.name === "adminBilling" ? <AdminBillingScreen /> : null}
      {screen.name === "adminPayments" ? <AdminPaymentsScreen /> : null}
      {screen.name === "adminAnnounce" ? <AdminAnnounceScreen /> : null}
      {screen.name === "adminEvents" ? <AdminEventsScreen /> : null}
      {screen.name === "adminRoles" ? <AdminRolesScreen /> : null}
      {screen.name === "adminCommittee" ? <AdminCommitteeScreen /> : null}
      {screen.name === "adminMore" ? <AdminMoreScreen /> : null}
      {screen.name === "adminReports" ? <AdminReportsScreen /> : null}
      {screen.name === "adminDocuments" ? <AdminDocumentsScreen /> : null}
      {screen.name === "adminWorkers" ? <AdminWorkersScreen /> : null}
      {screen.name === "adminBookings" ? <AdminBookingsScreen /> : null}
      {screen.name === "adminParcels" ? <AdminParcelsScreen /> : null}
      {screen.name === "adminStaff" ? <AdminStaffScreen /> : null}
      {screen.name === "adminLostFound" ? <AdminLostFoundScreen /> : null}
      {screen.name === "adminEssentials" ? <AdminEssentialsScreen /> : null}
      {screen.name === "adminSettings" ? <AdminSettingsScreen /> : null}
      {screen.name === "superLogin" ? <SuperLoginScreen /> : null}
      {screen.name === "superOverview" ? <SuperOverviewScreen /> : null}
      {screen.name === "superApartments" ? <SuperApartmentsScreen /> : null}
      {screen.name === "superCreateCommunity" ? <SuperCreateCommunityScreen /> : null}
      {screen.name === "superAdmins" ? <SuperAdminsScreen /> : null}
      {screen.name === "superUsers" ? <SuperUsersScreen /> : null}
      {screen.name === "superPlans" ? <SuperPlansScreen /> : null}
      {screen.name === "superSupport" ? <SuperSupportScreen /> : null}
      {screen.name === "superWorkers" ? <SuperWorkersScreen /> : null}
      {screen.name === "superReports" ? <SuperReportsScreen /> : null}
      {screen.name === "superAudit" ? <SuperAuditScreen /> : null}
      {screen.name === "superSettings" ? <SuperSettingsScreen /> : null}
      {screen.name === "superMore" ? <SuperMoreScreen /> : null}
    </NavContext.Provider>
  );
}
