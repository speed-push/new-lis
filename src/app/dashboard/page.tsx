import { db } from "@/lib/db";
import { format } from "date-fns";
import {
  FlaskConical,
  Clock,
  Users,
  AlertTriangle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "待检验", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  in_progress: { label: "检验中", className: "bg-blue-100 text-blue-800 border-blue-200" },
  completed: { label: "已完成", className: "bg-green-100 text-green-800 border-green-200" },
  abnormal: { label: "异常", className: "bg-red-100 text-red-800 border-red-200" },
};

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

  const stats = [
    {
      title: "今日检验量",
      value: todayReports,
      icon: FlaskConical,
      iconClassName: "text-blue-600 bg-blue-50",
    },
    {
      title: "待检验数",
      value: pendingCount,
      icon: Clock,
      iconClassName: "text-yellow-600 bg-yellow-50",
    },
    {
      title: "患者总数",
      value: patientCount,
      icon: Users,
      iconClassName: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "异常报告数",
      value: abnormalCount,
      icon: AlertTriangle,
      iconClassName: "text-red-600 bg-red-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-lg p-2 ${stat.iconClassName}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">最近检验单</CardTitle>
        </CardHeader>
        <CardContent>
          {recentReports.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              暂无检验单数据
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>检验项目</TableHead>
                  <TableHead>患者姓名</TableHead>
                  <TableHead>样本类型</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>送检医生</TableHead>
                  <TableHead>创建时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentReports.map((report) => {
                  const status = statusMap[report.status] ?? {
                    label: report.status,
                    className: "",
                  };
                  return (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.testItem}</TableCell>
                      <TableCell>{report.patient.name}</TableCell>
                      <TableCell>{report.sampleType}</TableCell>
                      <TableCell>
                        <Badge className={status.className}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>{report.doctorName}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(report.createdAt, "yyyy-MM-dd HH:mm")}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
