import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function CollectionsLayout({ children }: LayoutProps<"/collections">) {
  return <DashboardShell>{children}</DashboardShell>;
}
