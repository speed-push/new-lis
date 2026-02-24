"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  createPatientSchema,
  type CreatePatientInput,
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

interface PatientRecord {
  id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
}

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: PatientRecord | null;
  onSuccess: () => void;
}

export function PatientFormDialog({
  open,
  onOpenChange,
  patient,
  onSuccess,
}: PatientFormDialogProps) {
  const isEditing = !!patient;

  const form = useForm<CreatePatientInput>({
    resolver: zodResolver(createPatientSchema),
    defaultValues: {
      name: "",
      age: 0,
      gender: "male",
      phone: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (patient) {
        form.reset({
          name: patient.name,
          age: patient.age,
          gender: patient.gender as "male" | "female",
          phone: patient.phone,
        });
      } else {
        form.reset({ name: "", age: 0, gender: "male", phone: "" });
      }
    }
  }, [open, patient, form]);

  const onSubmit = async (values: CreatePatientInput) => {
    const url = isEditing ? `/api/patients/${patient.id}` : "/api/patients";
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const json = await res.json();
      if (json.success) {
        toast.success(isEditing ? "患者信息已更新" : "患者已成功添加");
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(json.error ?? "操作失败，请重试");
      }
    } catch {
      toast.error("网络异常，请检查后重试");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "编辑患者" : "新增患者"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              姓名
            </label>
            <Input
              id="name"
              placeholder="请输入姓名"
              {...form.register("name")}
            />
            {form.formState.errors.name?.message && (
              <p className="text-[0.8rem] text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="age" className="text-sm font-medium">
                年龄
              </label>
              <Input
                id="age"
                type="number"
                placeholder="请输入年龄"
                {...form.register("age", { valueAsNumber: true })}
              />
              {form.formState.errors.age?.message && (
                <p className="text-[0.8rem] text-destructive">
                  {form.formState.errors.age.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">性别</label>
              <Select
                value={form.watch("gender")}
                onValueChange={(v) =>
                  form.setValue("gender", v as "male" | "female", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择性别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.gender?.message && (
                <p className="text-[0.8rem] text-destructive">
                  {form.formState.errors.gender.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              手机号
            </label>
            <Input
              id="phone"
              placeholder="请输入手机号"
              {...form.register("phone")}
            />
            {form.formState.errors.phone?.message && (
              <p className="text-[0.8rem] text-destructive">
                {form.formState.errors.phone.message}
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
              {form.formState.isSubmitting
                ? "保存中..."
                : isEditing
                  ? "保存"
                  : "新增"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
