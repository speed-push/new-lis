import { db } from "@/lib/db";
import { getSession } from "@/lib/get-session";
import { SettingsTabs } from "@/components/settings/SettingsTabs";

export default async function SettingsPage() {
  const session = await getSession();
  const isAdmin = session?.user?.role === "admin";

  const users = isAdmin
    ? await db.user.findMany({
        select: { id: true, email: true, name: true, role: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      })
    : [];

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">系统设置</h1>
      <SettingsTabs isAdmin={isAdmin} users={serializedUsers} />
    </div>
  );
}
