import { getSession } from "@/lib/get-session";
import { UserMenu } from "@/components/layout/UserMenu";

export default async function DashboardPage() {
  const session = await getSession();

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-slate-900">仪表盘</h1>
        {session?.user ? (
          <UserMenu name={session.user.name ?? ""} role={session.user.role ?? ""} />
        ) : null}
      </header>
      <div className="p-6">
        <p className="text-sm text-slate-600">
          登录成功，欢迎进入 LIS 后台管理系统。
        </p>
      </div>
    </main>
  );
}
