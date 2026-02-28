import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    testReport: {
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import { DELETE, GET, PUT } from "@/app/api/reports/[id]/route";

const createContext = (id: string) =>
  ({
    params: Promise.resolve({ id }),
  }) as { params: Promise<{ id: string }> };

describe("Report Detail API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/reports/[id] 无效 ID 返回 400", async () => {
    const request = new NextRequest("http://localhost/api/reports/abc");
    const response = await GET(request, createContext("abc"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("无效的检验单 ID");
  });

  it("GET /api/reports/[id] 不存在返回 404", async () => {
    mockDb.testReport.findUnique.mockResolvedValue(null);
    const request = new NextRequest("http://localhost/api/reports/99");
    const response = await GET(request, createContext("99"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toContain("检验单不存在");
  });

  it("GET /api/reports/[id] 查询成功", async () => {
    const now = new Date();
    mockDb.testReport.findUnique.mockResolvedValue({
      id: 1,
      patientId: 1,
      sampleType: "血液",
      testItem: "血常规",
      status: "pending",
      doctorName: "张医生",
      resultData: null,
      createdAt: now,
      updatedAt: now,
      patient: {
        id: 1,
        name: "王五",
      },
    });

    const request = new NextRequest("http://localhost/api/reports/1");
    const response = await GET(request, createContext("1"));
    const json = (await response.json()) as {
      success: boolean;
      data?: { patient: { name: string } };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.patient.name).toBe("王五");
    expect(mockDb.testReport.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: { patient: true },
    });
  });

  it("PUT /api/reports/[id] 参数非法返回 400", async () => {
    const request = new NextRequest("http://localhost/api/reports/1", {
      method: "PUT",
      body: JSON.stringify({ status: "invalid" }),
      headers: { "content-type": "application/json" },
    });

    const response = await PUT(request, createContext("1"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("Invalid option");
  });

  it("PUT /api/reports/[id] 更新成功（状态变更）", async () => {
    const now = new Date();
    mockDb.testReport.findUnique.mockResolvedValue({
      id: 1,
      patientId: 1,
      sampleType: "血液",
      testItem: "血常规",
      status: "pending",
      doctorName: "张医生",
      resultData: null,
      createdAt: now,
      updatedAt: now,
    });
    mockDb.testReport.update.mockResolvedValue({
      id: 1,
      status: "completed",
      patient: { name: "王五" },
    });

    const request = new NextRequest("http://localhost/api/reports/1", {
      method: "PUT",
      body: JSON.stringify({ status: "completed" }),
      headers: { "content-type": "application/json" },
    });
    const response = await PUT(request, createContext("1"));
    const json = (await response.json()) as {
      success: boolean;
      data?: { status: string };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.status).toBe("completed");
    expect(mockDb.testReport.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: "completed" },
      include: {
        patient: {
          select: { name: true },
        },
      },
    });
  });

  it("DELETE /api/reports/[id] 删除成功", async () => {
    mockDb.testReport.findUnique.mockResolvedValue({ id: 1 });
    mockDb.testReport.delete.mockResolvedValue({ id: 1 });

    const request = new NextRequest("http://localhost/api/reports/1", {
      method: "DELETE",
    });
    const response = await DELETE(request, createContext("1"));
    const json = (await response.json()) as { success: boolean; data: null };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toBeNull();
    expect(mockDb.testReport.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });
});
