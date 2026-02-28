import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    patient: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import { GET, POST } from "@/app/api/patients/route";

describe("Patient API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/patients 返回分页数据", async () => {
    const now = new Date();
    mockDb.patient.findMany.mockResolvedValue([
      {
        id: 1,
        name: "张三",
        age: 30,
        gender: "male",
        phone: "13800138000",
        createdAt: now,
        updatedAt: now,
      },
    ]);
    mockDb.patient.count.mockResolvedValue(1);

    const request = new NextRequest(
      "http://localhost/api/patients?page=1&pageSize=10&name=张"
    );
    const response = await GET(request);
    const json = (await response.json()) as {
      success: boolean;
      data: Array<{ name: string }>;
      total: number;
      page: number;
      pageSize: number;
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.total).toBe(1);
    expect(json.page).toBe(1);
    expect(json.pageSize).toBe(10);
    expect(json.data[0]?.name).toBe("张三");
    expect(mockDb.patient.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { contains: "张" } },
      })
    );
  });

  it("POST /api/patients 参数非法时返回 400", async () => {
    const request = new NextRequest("http://localhost/api/patients", {
      method: "POST",
      body: JSON.stringify({
        name: "",
        age: -1,
        gender: "male",
        phone: "123",
      }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await POST(request);
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("姓名不能为空");
    expect(mockDb.patient.create).not.toHaveBeenCalled();
  });

  it("POST /api/patients 创建成功", async () => {
    const now = new Date();
    mockDb.patient.create.mockResolvedValue({
      id: 2,
      name: "李四",
      age: 26,
      gender: "female",
      phone: "13900001111",
      createdAt: now,
      updatedAt: now,
    });

    const request = new NextRequest("http://localhost/api/patients", {
      method: "POST",
      body: JSON.stringify({
        name: "李四",
        age: 26,
        gender: "female",
        phone: "13900001111",
      }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await POST(request);
    const json = (await response.json()) as {
      success: boolean;
      data?: { id: number; name: string };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.name).toBe("李四");
    expect(mockDb.patient.create).toHaveBeenCalledWith({
      data: {
        name: "李四",
        age: 26,
        gender: "female",
        phone: "13900001111",
      },
    });
  });
});
