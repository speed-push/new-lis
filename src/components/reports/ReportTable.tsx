"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, FileX2, Pencil, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ReportFormDialog } from "./ReportFormDialog";

interface Report {
  id: number;
  patientId: number;
  sampleType: string;
  testItem: string;
  status: string;
  resultData: string | null;
  doctorName: string;
  createdAt: string;
  patient: { name: string };
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "待检验", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  in_progress: { label: "检验中", className: "bg-blue-100 text-blue-800 border-blue-200" },
  completed: { label: "已完成", className: "bg-green-100 text-green-800 border-green-200" },
  abnormal: { label: "异常", className: "bg-red-100 text-red-800 border-red-200" },
};

const STATUS_TABS = [
  { value: "", label: "全部" },
  { value: "pending", label: "待检验" },
  { value: "in_progress", label: "检验中" },
  { value: "completed", label: "已完成" },
  { value: "abnormal", label: "异常" },
];

const PAGE_SIZE = 10;

export function ReportTable() {
  const [reports, setReports] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<Report | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Report | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [detailReport, setDetailReport] = useState<Report | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const fetchReports = useCallback(async (p: number, status: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(p),
        pageSize: String(PAGE_SIZE),
      });
      if (status) params.set("status", status);

      const res = await fetch(`/api/reports?${params}`);
      const json = await res.json();
      if (json.success) {
        setReports(json.data);
        setTotal(json.total);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(page, statusFilter);
  }, [page, statusFilter, fetchReports]);

  useEffect(() => {
    const onDataMutated = (event: Event) => {
      const detail = (event as CustomEvent<{ type?: string }>).detail;
      if (detail?.type === "report") {
        fetchReports(page, statusFilter);
      }
    };
    window.addEventListener("data-mutated", onDataMutated);
    return () => window.removeEventListener("data-mutated", onDataMutated);
  }, [page, statusFilter, fetchReports]);

  const handleTabChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleAdd = () => {
    setEditingReport(null);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/reports/${deleteTarget.id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        toast.success("检验单已删除");
      } else {
        toast.error(json.error ?? "删除失败");
      }
      setDeleteTarget(null);
      fetchReports(page, statusFilter);
    } catch {
      toast.error("网络异常，请检查后重试");
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (report: Report, newStatus: string) => {
    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      const label = STATUS_CONFIG[newStatus]?.label ?? newStatus;
      if (json.success) {
        toast.success(`状态已更新为「${label}」`);
      } else {
        toast.error(json.error ?? "状态更新失败");
      }
      fetchReports(page, statusFilter);
    } catch {
      toast.error("网络异常，请检查后重试");
    }
  };

  const handleFormSuccess = () => {
    fetchReports(page, statusFilter);
  };

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-3">
        <Tabs value={statusFilter} onValueChange={handleTabChange}>
          <TabsList>
            {STATUS_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Button onClick={handleAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          新增检验单
        </Button>
      </div>

      {/* 表格 */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileX2}
          title="暂无检验单数据"
          description={statusFilter ? "当前筛选条件下无数据" : undefined}
          actionLabel={statusFilter ? undefined : "新增检验单"}
          onAction={statusFilter ? undefined : handleAdd}
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>检验项目</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>样本类型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>送检医生</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="w-[120px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((r) => {
                const sc = STATUS_CONFIG[r.status] ?? { label: r.status, className: "" };
                return (
                  <TableRow
                    key={r.id}
                    className="cursor-pointer"
                    onClick={() => setDetailReport(r)}
                  >
                    <TableCell className="font-medium">{r.testItem}</TableCell>
                    <TableCell>{r.patient.name}</TableCell>
                    <TableCell>{r.sampleType}</TableCell>
                    <TableCell>
                      <Badge className={sc.className}>{sc.label}</Badge>
                    </TableCell>
                    <TableCell>{r.doctorName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(r.createdAt), "yyyy-MM-dd HH:mm")}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        {/* 状态变更下拉 */}
                        <Select
                          value={r.status}
                          onValueChange={(v) => handleStatusChange(r, v)}
                        >
                          <SelectTrigger className="h-8 w-20 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                              <SelectItem key={key} value={key}>
                                {cfg.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingReport(r);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(r)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* 分页 */}
      {!loading && reports.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            共 {total} 条，第 {page}/{totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}

      {/* 新增弹窗 */}
      <ReportFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        report={editingReport}
        onSuccess={handleFormSuccess}
      />

      {/* 删除确认 */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除检验单「{deleteTarget?.testItem} - {deleteTarget?.patient.name}」吗？此操作不可恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "删除中..." : "确认删除"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 详情侧滑 */}
      <Sheet open={!!detailReport} onOpenChange={(open) => { if (!open) setDetailReport(null); }}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>检验单详情</SheetTitle>
          </SheetHeader>
          {detailReport && (
            <div className="mt-6 space-y-4">
              <DetailRow label="检验项目" value={detailReport.testItem} />
              <DetailRow label="患者姓名" value={detailReport.patient.name} />
              <DetailRow label="样本类型" value={detailReport.sampleType} />
              <DetailRow
                label="状态"
                value={
                  <Badge className={STATUS_CONFIG[detailReport.status]?.className}>
                    {STATUS_CONFIG[detailReport.status]?.label ?? detailReport.status}
                  </Badge>
                }
              />
              <DetailRow label="送检医生" value={detailReport.doctorName} />
              <DetailRow
                label="创建时间"
                value={format(new Date(detailReport.createdAt), "yyyy-MM-dd HH:mm:ss")}
              />
              <DetailRow
                label="检验结果"
                value={detailReport.resultData || "暂无结果"}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-20 shrink-0 text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
}
