import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    patient: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    testReport: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import {
  addPatient,
  addReport,
  getDashboardStats,
  queryPatients,
  queryReports,
  updateReportStatus,
} from "@/lib/ai-tools";

describe("ai-tools execute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("queryPatients 按关键字查询并格式化性别与时间", async () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    mockDb.patient.findMany.mockResolvedValue([
      {
        id: 1,
        name: "张三",
        age: 30,
        gender: "male",
        phone: "13800138000",
        createdAt: now,
      },
    ]);

    const result = await (queryPatients as any).execute({ keyword: "张" });

    expect(mockDb.patient.findMany).toHaveBeenCalledWith({
      where: { name: { contains: "张" } },
      take: 10,
      orderBy: { createdAt: "desc" },
    });
    expect(result).toEqual([
      {
        id: 1,
        name: "张三",
        age: 30,
        gender: "男",
        phone: "13800138000",
        createdAt: now.toISOString(),
      },
    ]);
  });

  it("addPatient 创建患者并返回摘要", async () => {
    mockDb.patient.create.mockResolvedValue({
      id: 9,
      name: "李四",
    });

    const result = await (addPatient as any).execute({
      name: "李四",
      age: 26,
      gender: "female",
      phone: "13900001111",
    });

    expect(mockDb.patient.create).toHaveBeenCalledWith({
      data: {
        name: "李四",
        age: 26,
        gender: "female",
        phone: "13900001111",
      },
    });
    expect(result).toEqual({
      id: 9,
      name: "李四",
      message: "患者「李四」已成功添加",
    });
  });

  it("queryReports 支持按 patientId 或 patientName 筛选", async () => {
    const now = new Date("2026-01-02T00:00:00.000Z");
    mockDb.testReport.findMany.mockResolvedValue([
      {
        id: 1,
        testItem: "血常规",
        sampleType: "血液",
        status: "pending",
        doctorName: "张医生",
        resultData: null,
        createdAt: now,
        patient: { name: "王五" },
      },
    ]);

    const result = await (queryReports as any).execute({
      patientId: 1,
      patientName: "王",
    });

    expect(mockDb.testReport.findMany).toHaveBeenCalledWith({
      where: {
        patientId: 1,
        patient: { name: { contains: "王" } },
      },
      include: { patient: { select: { name: true } } },
      take: 20,
      orderBy: { createdAt: "desc" },
    });
    expect(result[0].status).toBe("待检验");
  });

  it("addReport 在患者不存在时返回错误", async () => {
    mockDb.patient.findUnique.mockResolvedValue(null);

    const result = await (addReport as any).execute({
      patientId: 100,
      sampleType: "血液",
      testItem: "血常规",
      doctorName: "张医生",
    });

    expect(result).toEqual({
      error: "未找到 ID 为 100 的患者",
    });
    expect(mockDb.testReport.create).not.toHaveBeenCalled();
  });

  it("updateReportStatus 更新状态并返回中文状态文案", async () => {
    mockDb.testReport.findUnique.mockResolvedValue({ id: 1, status: "pending" });
    mockDb.testReport.update.mockResolvedValue({ id: 1, status: "completed" });

    const result = await (updateReportStatus as any).execute({
      reportId: 1,
      status: "completed",
    });

    expect(mockDb.testReport.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: "completed" },
    });
    expect(result).toEqual({
      message: "检验单 #1 状态已更新为「已完成」",
    });
  });

  it("getDashboardStats 聚合统计数量", async () => {
    mockDb.patient.count.mockResolvedValue(10);
    mockDb.testReport.count
      .mockResolvedValueOnce(20)
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(6)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(2);

    const result = await (getDashboardStats as any).execute({});

    expect(result).toEqual({
      totalPatients: 10,
      totalReports: 20,
      pendingReports: 5,
      inProgressReports: 6,
      completedReports: 7,
      abnormalReports: 2,
    });
  });
});
