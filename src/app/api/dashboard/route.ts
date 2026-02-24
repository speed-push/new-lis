import { db } from "@/lib/db";

export async function GET() {
  try {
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

    return Response.json({
      success: true,
      data: {
        todayReports,
        pendingCount,
        patientCount,
        abnormalCount,
        recentReports: recentReports.map((item) => ({
          ...item,
          createdAt: item.createdAt.toISOString(),
        })),
      },
    });
  } catch {
    return Response.json(
      {
        success: false,
        error: "获取仪表盘数据失败",
      },
      { status: 500 }
    );
  }
}
