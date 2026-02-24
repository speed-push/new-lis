import { ReportTable } from "@/components/reports/ReportTable";

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">检验单管理</h1>
      <ReportTable />
    </div>
  );
}
