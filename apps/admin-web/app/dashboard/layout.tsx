import type { ReactNode } from "react";

import { AppShell } from "../../components/app-shell";
import { residentNav } from "../../lib/nav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AppShell groups={residentNav}>{children}</AppShell>;
}
