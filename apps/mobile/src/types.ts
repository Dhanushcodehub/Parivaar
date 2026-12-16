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
  | { name: "checkout" }
  | { name: "payments" }
  | { name: "events" }
  | { name: "eventDetail"; title: string }
  | { name: "workers" }
  | { name: "workerDetail"; worker: string }
  | { name: "documents" }
  | { name: "visitors" }
  | { name: "family" }
  | { name: "settings" }
  | { name: "help" }
  | { name: "amenities" }
  | { name: "bookSlot" }
  | { name: "courts" }
  | { name: "guestRoom" }
  | { name: "activities" }
  | { name: "dailyHelp" }
  | { name: "staffAttendance" }
  | { name: "staffSalary" }
  | { name: "staffFeedback" }
  | { name: "parcel" }
  | { name: "parcelRecord" }
  | { name: "parcelVerify" }
  | { name: "essentials" }
  | { name: "newSubscription" }
  | { name: "pauseDelivery" }
  | { name: "essentialTracking" }
  | { name: "lostFound" }
  | { name: "reportLost" }
  | { name: "reportFound" }
  | { name: "lostFoundItem"; id: string }
  | { name: "adminLogin" }
  | { name: "adminOverview" }
  | { name: "adminComplaints" }
  | { name: "adminComplaint"; id: string }
  | { name: "adminResidents" }
  | { name: "adminApprove" }
  | { name: "adminTowers" }
  | { name: "adminInvite" }
  | { name: "adminBilling" }
  | { name: "adminPayments" }
  | { name: "adminAnnounce" }
  | { name: "adminEvents" }
  | { name: "adminRoles" }
  | { name: "adminCommittee" }
  | { name: "adminMore" }
  | { name: "adminReports" }
  | { name: "adminDocuments" }
  | { name: "adminWorkers" }
  | { name: "adminBookings" }
  | { name: "adminParcels" }
  | { name: "adminStaff" }
  | { name: "adminLostFound" }
  | { name: "adminEssentials" }
  | { name: "adminSettings" }
  | { name: "superLogin" }
  | { name: "superOverview" }
  | { name: "superApartments" }
  | { name: "superCreateCommunity" }
  | { name: "superAdmins" }
  | { name: "superUsers" }
  | { name: "superPlans" }
  | { name: "superSupport" }
  | { name: "superWorkers" }
  | { name: "superReports" }
  | { name: "superAudit" }
  | { name: "superSettings" }
  | { name: "superMore" };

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
