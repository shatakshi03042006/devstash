import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return <DashboardShell>{children}</DashboardShell>;
}
