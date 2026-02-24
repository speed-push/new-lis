import { getSession } from "@/lib/get-session";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AIAssistantWidget } from "@/components/ai-assistant/AIAssistantWidget";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <DashboardShell
      userName={session?.user?.name ?? ""}
      userRole={session?.user?.role ?? ""}
    >
      {children}
      <AIAssistantWidget />
    </DashboardShell>
  );
}
