"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { FlaskConical, Clock, Users, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

type Report = {
  id: number;
  testItem: string;
  sampleType: string;
  status: string;
  doctorName: string;
  createdAt: string;
  patient: { name: string };
};

type DashboardPayload = {
  success: boolean;
  data: {
    todayReports: number;
    pendingCount: number;
    patientCount: number;
    abnormalCount: number;
    recentReports: Report[];
  };
  error?: string;
};

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "待检验", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  in_progress: { label: "检验中", className: "bg-blue-100 text-blue-800 border-blue-200" },
  completed: { label: "已完成", className: "bg-green-100 text-green-800 border-green-200" },
  abnormal: { label: "异常", className: "bg-red-100 text-red-800 border-red-200" },
};

export function DashboardOverview({
  initialData,
}: {
  initialData: DashboardPayload["data"];
}) {
  const [data, setData] = useState(initialData);

  const fetchDashboardData = useCallback(async () => {
    const res = await fetch("/api/dashboard");
    const json: DashboardPayload = await res.json();
    if (json.success) {
      setData(json.data);
    }
  }, []);

  useEffect(() => {
    const onDataMutated = (event: Event) => {
      const detail = (event as CustomEvent<{ type?: string }>).detail;
      if (detail?.type === "patient" || detail?.type === "report") {
        void fetchDashboardData();
      }
    };
    window.addEventListener("data-mutated", onDataMutated);
    return () => window.removeEventListener("data-mutated", onDataMutated);
  }, [fetchDashboardData]);

  const stats = useMemo(
    () => [
      {
        title: "今日检验量",
        value: data.todayReports,
        icon: FlaskConical,
        iconClassName: "text-blue-600 bg-blue-50",
      },
      {
        title: "待检验数",
        value: data.pendingCount,
        icon: Clock,
        iconClassName: "text-yellow-600 bg-yellow-50",
      },
      {
        title: "患者总数",
        value: data.patientCount,
        icon: Users,
        iconClassName: "text-emerald-600 bg-emerald-50",
      },
      {
        title: "异常报告数",
        value: data.abnormalCount,
        icon: AlertTriangle,
        iconClassName: "text-red-600 bg-red-50",
      },
    ],
    [data]
  );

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
          {data.recentReports.length === 0 ? (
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
                {data.recentReports.map((report) => {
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
                        {format(new Date(report.createdAt), "yyyy-MM-dd HH:mm")}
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
