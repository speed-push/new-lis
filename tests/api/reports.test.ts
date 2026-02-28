import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    patient: {
      findUnique: vi.fn(),
    },
    testReport: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import { GET, POST } from "@/app/api/reports/route";

describe("Report API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/reports 支持筛选并返回分页数据", async () => {
    const now = new Date();
    mockDb.testReport.findMany.mockResolvedValue([
      {
        id: 1,
        patientId: 1,
        sampleType: "血液",
        testItem: "血常规",
        status: "pending",
        doctorName: "李医生",
        resultData: null,
        createdAt: now,
        updatedAt: now,
        patient: { name: "王五" },
      },
    ]);
    mockDb.testReport.count.mockResolvedValue(1);

    const request = new NextRequest(
      "http://localhost/api/reports?page=1&pageSize=10&patientId=1&status=pending"
    );
    const response = await GET(request);
    const json = (await response.json()) as {
      success: boolean;
      data: Array<{ patient: { name: string } }>;
      total: number;
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.total).toBe(1);
    expect(json.data[0]?.patient.name).toBe("王五");
    expect(mockDb.testReport.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { patientId: 1, status: "pending" },
      })
    );
  });

  it("POST /api/reports 参数非法时返回 400", async () => {
    const request = new NextRequest("http://localhost/api/reports", {
      method: "POST",
      body: JSON.stringify({
        patientId: 0,
        sampleType: "血液",
        testItem: "",
        doctorName: "",
      }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await POST(request);
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("患者 ID 必须为正整数");
    expect(mockDb.testReport.create).not.toHaveBeenCalled();
  });

  it("POST /api/reports 患者不存在返回 400", async () => {
    mockDb.patient.findUnique.mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/reports", {
      method: "POST",
      body: JSON.stringify({
        patientId: 1,
        sampleType: "血液",
        testItem: "血常规",
        doctorName: "李医生",
      }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await POST(request);
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("患者不存在");
    expect(mockDb.testReport.create).not.toHaveBeenCalled();
  });

  it("POST /api/reports 创建成功，默认 pending", async () => {
    const now = new Date();
    mockDb.patient.findUnique.mockResolvedValue({ id: 1, name: "王五" });
    mockDb.testReport.create.mockResolvedValue({
      id: 2,
      patientId: 1,
      sampleType: "血液",
      testItem: "血常规",
      status: "pending",
      doctorName: "李医生",
      createdAt: now,
      updatedAt: now,
      patient: { name: "王五" },
    });

    const request = new NextRequest("http://localhost/api/reports", {
      method: "POST",
      body: JSON.stringify({
        patientId: 1,
        sampleType: "血液",
        testItem: "血常规",
        doctorName: "李医生",
      }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await POST(request);
    const json = (await response.json()) as {
      success: boolean;
      data?: { status: string; patient: { name: string } };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.status).toBe("pending");
    expect(json.data?.patient.name).toBe("王五");
    expect(mockDb.testReport.create).toHaveBeenCalledWith({
      data: {
        patientId: 1,
        sampleType: "血液",
        testItem: "血常规",
        doctorName: "李医生",
        status: "pending",
      },
      include: {
        patient: {
          select: { name: true },
        },
      },
    });
  });
});
