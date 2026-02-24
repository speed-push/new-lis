"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createReportSchema,
  type CreateReportInput,
} from "@/lib/validations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ChevronsUpDown, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PatientOption {
  id: number;
  name: string;
}

interface ReportRecord {
  id: number;
  patientId: number;
  sampleType: string;
  testItem: string;
  doctorName: string;
  patient: { name: string };
}

interface ReportFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report?: ReportRecord | null;
  onSuccess: () => void;
}

const SAMPLE_TYPES = ["血液", "尿液", "分泌物", "粪便", "其他"] as const;

export function ReportFormDialog({
  open,
  onOpenChange,
  report,
  onSuccess,
}: ReportFormDialogProps) {
  const isEditing = !!report;
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [patientOpen, setPatientOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");

  const form = useForm<CreateReportInput>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      patientId: 0,
      sampleType: "血液",
      testItem: "",
      doctorName: "",
    },
  });

  const selectedPatientId = form.watch("patientId");
  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const searchPatients = useCallback(async (keyword: string) => {
    const params = new URLSearchParams({ pageSize: "20" });
    if (keyword) params.set("name", keyword);
    const res = await fetch(`/api/patients?${params}`);
    const json = await res.json();
    if (json.success) {
      setPatients(json.data.map((p: { id: number; name: string }) => ({ id: p.id, name: p.name })));
    }
  }, []);

  useEffect(() => {
    if (open) {
      searchPatients("");
      if (report) {
        form.reset({
          patientId: report.patientId,
          sampleType: report.sampleType as CreateReportInput["sampleType"],
          testItem: report.testItem,
          doctorName: report.doctorName,
        });
      } else {
        form.reset({ patientId: 0, sampleType: "血液", testItem: "", doctorName: "" });
      }
    }
  }, [open, report, form, searchPatients]);

  useEffect(() => {
    if (patientOpen) {
      const timer = setTimeout(() => searchPatients(patientSearch), 300);
      return () => clearTimeout(timer);
    }
  }, [patientSearch, patientOpen, searchPatients]);

  const onSubmit = async (values: CreateReportInput) => {
    try {
      if (isEditing) {
        const res = await fetch(`/api/reports/${report.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: undefined,
            resultData: undefined,
          }),
        });
        const json = await res.json();
        if (json.success) {
          toast.success("检验单已更新");
          onOpenChange(false);
          onSuccess();
        } else {
          toast.error(json.error ?? "更新失败，请重试");
        }
      } else {
        const res = await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const json = await res.json();
        if (json.success) {
          toast.success("检验单已成功创建");
          onOpenChange(false);
          onSuccess();
        } else {
          toast.error(json.error ?? "创建失败，请重试");
        }
      }
    } catch {
      toast.error("网络异常，请检查后重试");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "编辑检验单" : "新增检验单"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* 患者选择 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">患者</label>
            <Popover open={patientOpen} onOpenChange={setPatientOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={patientOpen}
                  className="w-full justify-between font-normal"
                  type="button"
                  disabled={isEditing}
                >
                  {selectedPatient ? selectedPatient.name : "选择患者..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder="搜索患者姓名..."
                    value={patientSearch}
                    onValueChange={setPatientSearch}
                  />
                  <CommandList>
                    <CommandEmpty>未找到患者</CommandEmpty>
                    <CommandGroup>
                      {patients.map((p) => (
                        <CommandItem
                          key={p.id}
                          value={String(p.id)}
                          onSelect={() => {
                            form.setValue("patientId", p.id, { shouldValidate: true });
                            setPatientOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedPatientId === p.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {p.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {form.formState.errors.patientId?.message && (
              <p className="text-[0.8rem] text-destructive">
                {form.formState.errors.patientId.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* 样本类型 */}
            <div className="space-y-2">
              <label className="text-sm font-medium">样本类型</label>
              <Select
                value={form.watch("sampleType")}
                onValueChange={(v) =>
                  form.setValue("sampleType", v as CreateReportInput["sampleType"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择样本类型" />
                </SelectTrigger>
                <SelectContent>
                  {SAMPLE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 检验项目 */}
            <div className="space-y-2">
              <label htmlFor="testItem" className="text-sm font-medium">
                检验项目
              </label>
              <Input
                id="testItem"
                placeholder="如：血常规"
                {...form.register("testItem")}
              />
              {form.formState.errors.testItem?.message && (
                <p className="text-[0.8rem] text-destructive">
                  {form.formState.errors.testItem.message}
                </p>
              )}
            </div>
          </div>

          {/* 送检医生 */}
          <div className="space-y-2">
            <label htmlFor="doctorName" className="text-sm font-medium">
              送检医生
            </label>
            <Input
              id="doctorName"
              placeholder="请输入送检医生姓名"
              {...form.register("doctorName")}
            />
            {form.formState.errors.doctorName?.message && (
              <p className="text-[0.8rem] text-destructive">
                {form.formState.errors.doctorName.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "保存中..." : isEditing ? "保存" : "新增"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
