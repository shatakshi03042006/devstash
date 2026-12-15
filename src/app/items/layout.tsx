import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function ItemsLayout({ children }: LayoutProps<"/items">) {
  return <DashboardShell>{children}</DashboardShell>;
}
