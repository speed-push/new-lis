import { tool } from "ai";
import { z } from "zod";
import { db } from "@/lib/db";

export const queryPatients = tool({
  description: "根据姓名模糊搜索患者列表",
  inputSchema: z.object({
    keyword: z.string().optional().describe("患者姓名关键词，为空则返回全部"),
  }),
  execute: async ({ keyword }: { keyword?: string }) => {
    const patients = await db.patient.findMany({
      where: keyword ? { name: { contains: keyword } } : undefined,
      take: 10,
      orderBy: { createdAt: "desc" },
    });
    return patients.map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      gender: p.gender === "male" ? "男" : "女",
      phone: p.phone,
      createdAt: p.createdAt.toISOString(),
    }));
  },
});

export const addPatient = tool({
  description: "新增一个患者记录",
  inputSchema: z.object({
    name: z.string().describe("患者姓名"),
    age: z.number().int().min(0).max(200).describe("患者年龄"),
    gender: z.enum(["male", "female"]).describe("性别：male 或 female"),
    phone: z.string().describe("手机号"),
  }),
  execute: async ({
    name,
    age,
    gender,
    phone,
  }: {
    name: string;
    age: number;
    gender: "male" | "female";
    phone: string;
  }) => {
    const patient = await db.patient.create({
      data: { name, age, gender, phone },
    });
    return { id: patient.id, name: patient.name, message: `患者「${name}」已成功添加` };
  },
});

export const queryReports = tool({
  description: "查询检验单列表，可按患者 ID 或患者姓名筛选",
  inputSchema: z.object({
    patientId: z.number().int().optional().describe("患者 ID"),
    patientName: z.string().optional().describe("患者姓名关键词"),
  }),
  execute: async ({
    patientId,
    patientName,
  }: {
    patientId?: number;
    patientName?: string;
  }) => {
    const reports = await db.testReport.findMany({
      where: {
        ...(patientId ? { patientId } : {}),
        ...(patientName ? { patient: { name: { contains: patientName } } } : {}),
      },
      include: { patient: { select: { name: true } } },
      take: 20,
      orderBy: { createdAt: "desc" },
    });

    const statusLabels: Record<string, string> = {
      pending: "待检验",
      in_progress: "检验中",
      completed: "已完成",
      abnormal: "异常",
    };

    return reports.map((r) => ({
      id: r.id,
      patientName: r.patient.name,
      testItem: r.testItem,
      sampleType: r.sampleType,
      status: statusLabels[r.status] ?? r.status,
      doctorName: r.doctorName,
      resultData: r.resultData,
      createdAt: r.createdAt.toISOString(),
    }));
  },
});

export const addReport = tool({
  description: "新增一条检验单",
  inputSchema: z.object({
    patientId: z.number().int().describe("患者 ID"),
    sampleType: z.string().describe("样本类型：血液、尿液、分泌物、粪便、其他"),
    testItem: z.string().describe("检验项目名称，如血常规、尿常规"),
    doctorName: z.string().describe("送检医生姓名"),
  }),
  execute: async ({
    patientId,
    sampleType,
    testItem,
    doctorName,
  }: {
    patientId: number;
    sampleType: string;
    testItem: string;
    doctorName: string;
  }) => {
    const patient = await db.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      return { error: `未找到 ID 为 ${patientId} 的患者` };
    }
    const report = await db.testReport.create({
      data: { patientId, sampleType, testItem, doctorName, status: "pending" },
    });
    return {
      id: report.id,
      message: `检验单已创建：${testItem}（患者：${patient.name}）`,
    };
  },
});

export const updateReportStatus = tool({
  description: "更新检验单状态",
  inputSchema: z.object({
    reportId: z.number().int().describe("检验单 ID"),
    status: z.enum(["pending", "in_progress", "completed", "abnormal"]).describe(
      "新状态：pending(待检验)、in_progress(检验中)、completed(已完成)、abnormal(异常)"
    ),
  }),
  execute: async ({
    reportId,
    status,
  }: {
    reportId: number;
    status: "pending" | "in_progress" | "completed" | "abnormal";
  }) => {
    const existing = await db.testReport.findUnique({ where: { id: reportId } });
    if (!existing) {
      return { error: `未找到 ID 为 ${reportId} 的检验单` };
    }
    const statusLabels: Record<string, string> = {
      pending: "待检验",
      in_progress: "检验中",
      completed: "已完成",
      abnormal: "异常",
    };
    await db.testReport.update({ where: { id: reportId }, data: { status } });
    return { message: `检验单 #${reportId} 状态已更新为「${statusLabels[status]}」` };
  },
});

export const getDashboardStats = tool({
  description: "获取系统统计数据：患者总数、各状态检验单数量",
  inputSchema: z.object({}),
  execute: async () => {
    const [totalPatients, totalReports, pendingReports, inProgressReports, completedReports, abnormalReports] =
      await Promise.all([
        db.patient.count(),
        db.testReport.count(),
        db.testReport.count({ where: { status: "pending" } }),
        db.testReport.count({ where: { status: "in_progress" } }),
        db.testReport.count({ where: { status: "completed" } }),
        db.testReport.count({ where: { status: "abnormal" } }),
      ]);

    return {
      totalPatients,
      totalReports,
      pendingReports,
      inProgressReports,
      completedReports,
      abnormalReports,
    };
  },
});

export const aiTools = {
  query_patients: queryPatients,
  add_patient: addPatient,
  query_reports: queryReports,
  add_report: addReport,
  update_report_status: updateReportStatus,
  get_dashboard_stats: getDashboardStats,
};
