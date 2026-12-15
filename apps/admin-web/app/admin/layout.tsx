import type { ReactNode } from "react";

import { AppShell } from "../../components/app-shell";
import { adminNav, adminTabs } from "../../lib/nav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell groups={adminNav} tabs={adminTabs} roleLabel="Apartment admin">
      {children}
    </AppShell>
  );
}
