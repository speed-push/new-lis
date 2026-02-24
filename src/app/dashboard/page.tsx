import { db } from "@/lib/db";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";

async function getDashboardData() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [todayReports, pendingCount, patientCount, abnormalCount, recentReports] =
    await Promise.all([
      db.testReport.count({ where: { createdAt: { gte: todayStart } } }),
      db.testReport.count({ where: { status: "pending" } }),
      db.patient.count(),
      db.testReport.count({ where: { status: "abnormal" } }),
      db.testReport.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { patient: { select: { name: true } } },
      }),
    ]);

  return { todayReports, pendingCount, patientCount, abnormalCount, recentReports };
}

export default async function DashboardPage() {
  const { todayReports, pendingCount, patientCount, abnormalCount, recentReports } =
    await getDashboardData();

  return (
    <DashboardOverview
      initialData={{
        todayReports,
        pendingCount,
        patientCount,
        abnormalCount,
        recentReports: recentReports.map((item) => ({
          ...item,
          createdAt: item.createdAt.toISOString(),
        })),
      }}
    />
  );
}
