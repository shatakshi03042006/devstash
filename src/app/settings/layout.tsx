import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return <DashboardShell>{children}</DashboardShell>;
}
