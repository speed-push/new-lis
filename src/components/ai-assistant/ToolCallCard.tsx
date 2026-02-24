"use client";

import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ToolPart = {
  type: string;
  state: string;
  toolCallId: string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
  toolName?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getToolName(part: ToolPart) {
  if (part.type === "dynamic-tool") return part.toolName ?? "unknown";
  if (part.type.startsWith("tool-")) return part.type.slice(5);
  return part.type;
}

function getStateMeta(state: string) {
  if (state === "output-error" || state === "output-denied") {
    return {
      label: "失败",
      icon: AlertCircle,
      className: "text-destructive",
    };
  }
  if (state === "output-available") {
    return {
      label: "成功",
      icon: CheckCircle2,
      className: "text-green-600",
    };
  }
  return {
    label: "调用中",
    icon: Loader2,
    className: "text-muted-foreground",
  };
}

function renderObjectRows(obj: Record<string, unknown>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <tbody>
          {Object.entries(obj).map(([key, value]) => (
            <tr key={key}>
              <td className="border px-2 py-1 font-medium">{key}</td>
              <td className="border px-2 py-1">{String(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderOutput(toolName: string, output: unknown) {
  if (toolName === "query_patients" && Array.isArray(output)) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border px-2 py-1 text-left">姓名</th>
              <th className="border px-2 py-1 text-left">性别</th>
              <th className="border px-2 py-1 text-left">年龄</th>
              <th className="border px-2 py-1 text-left">手机号</th>
            </tr>
          </thead>
          <tbody>
            {output.map((row, idx) => {
              if (!isRecord(row)) return null;
              return (
                <tr key={idx}>
                  <td className="border px-2 py-1">{String(row.name ?? "-")}</td>
                  <td className="border px-2 py-1">{String(row.gender ?? "-")}</td>
                  <td className="border px-2 py-1">{String(row.age ?? "-")}</td>
                  <td className="border px-2 py-1">{String(row.phone ?? "-")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (toolName === "query_reports" && Array.isArray(output)) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border px-2 py-1 text-left">检验项目</th>
              <th className="border px-2 py-1 text-left">患者</th>
              <th className="border px-2 py-1 text-left">状态</th>
            </tr>
          </thead>
          <tbody>
            {output.map((row, idx) => {
              if (!isRecord(row)) return null;
              return (
                <tr key={idx}>
                  <td className="border px-2 py-1">{String(row.testItem ?? "-")}</td>
                  <td className="border px-2 py-1">{String(row.patientName ?? "-")}</td>
                  <td className="border px-2 py-1">{String(row.status ?? "-")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (
    toolName === "add_patient" ||
    toolName === "add_report" ||
    toolName === "update_report_status"
  ) {
    if (isRecord(output)) {
      return <p className="text-xs">{String(output.message ?? JSON.stringify(output))}</p>;
    }
  }

  if (toolName === "get_dashboard_stats" && isRecord(output)) {
    return renderObjectRows(output);
  }

  if (isRecord(output)) return renderObjectRows(output);
  if (Array.isArray(output)) return <pre className="text-xs">{JSON.stringify(output, null, 2)}</pre>;
  return <p className="text-xs">{String(output ?? "")}</p>;
}

export function ToolCallCard({ part }: { part: ToolPart }) {
  const toolName = getToolName(part);
  const meta = getStateMeta(part.state);
  const Icon = meta.icon;

  return (
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-mono text-[10px]">
            {toolName}
          </Badge>
          <span className={cn("flex items-center gap-1 text-xs", meta.className)}>
            <Icon className={cn("h-3.5 w-3.5", part.state === "output-available" ? "" : "animate-spin")} />
            {meta.label}
          </span>
        </div>
      </div>

      {(part.state === "output-error" || part.state === "output-denied") && (
        <p className="text-xs text-destructive">{part.errorText ?? "工具调用失败"}</p>
      )}

      {part.state === "output-available" && renderOutput(toolName, part.output)}
    </div>
  );
}
