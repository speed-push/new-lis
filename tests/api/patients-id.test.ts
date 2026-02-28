import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    patient: {
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import { GET, PUT, DELETE } from "@/app/api/patients/[id]/route";

const createContext = (id: string) =>
  ({
    params: Promise.resolve({ id }),
  }) as { params: Promise<{ id: string }> };

describe("Patient Detail API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/patients/[id] 无效 ID 返回 400", async () => {
    const request = new NextRequest("http://localhost/api/patients/abc");
    const response = await GET(request, createContext("abc"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("无效的患者 ID");
  });

  it("GET /api/patients/[id] 不存在返回 404", async () => {
    mockDb.patient.findUnique.mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/patients/1");
    const response = await GET(request, createContext("1"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toContain("患者不存在");
  });

  it("GET /api/patients/[id] 查询成功", async () => {
    const now = new Date();
    mockDb.patient.findUnique.mockResolvedValue({
      id: 1,
      name: "张三",
      age: 30,
      gender: "male",
      phone: "13800138000",
      createdAt: now,
      updatedAt: now,
      reports: [],
    });

    const request = new NextRequest("http://localhost/api/patients/1");
    const response = await GET(request, createContext("1"));
    const json = (await response.json()) as {
      success: boolean;
      data?: { name: string };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.name).toBe("张三");
    expect(mockDb.patient.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: { reports: true },
    });
  });

  it("PUT /api/patients/[id] 参数非法返回 400", async () => {
    const request = new NextRequest("http://localhost/api/patients/1", {
      method: "PUT",
      body: JSON.stringify({ age: -1 }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await PUT(request, createContext("1"));
    const json = (await response.json()) as { success: boolean; error: string };

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("年龄不能小于 0");
  });

  it("PUT /api/patients/[id] 更新成功", async () => {
    const now = new Date();
    mockDb.patient.findUnique.mockResolvedValue({
      id: 1,
      name: "张三",
      age: 30,
      gender: "male",
      phone: "13800138000",
      createdAt: now,
      updatedAt: now,
    });
    mockDb.patient.update.mockResolvedValue({
      id: 1,
      name: "张三",
      age: 31,
      gender: "male",
      phone: "13800138000",
      createdAt: now,
      updatedAt: now,
    });

    const request = new NextRequest("http://localhost/api/patients/1", {
      method: "PUT",
      body: JSON.stringify({ age: 31 }),
      headers: {
        "content-type": "application/json",
      },
    });

    const response = await PUT(request, createContext("1"));
    const json = (await response.json()) as {
      success: boolean;
      data?: { age: number };
    };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data?.age).toBe(31);
    expect(mockDb.patient.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { age: 31 },
    });
  });

  it("DELETE /api/patients/[id] 删除成功", async () => {
    const now = new Date();
    mockDb.patient.findUnique.mockResolvedValue({
      id: 1,
      name: "张三",
      age: 30,
      gender: "male",
      phone: "13800138000",
      createdAt: now,
      updatedAt: now,
    });
    mockDb.patient.delete.mockResolvedValue({
      id: 1,
    });

    const request = new NextRequest("http://localhost/api/patients/1", {
      method: "DELETE",
    });
    const response = await DELETE(request, createContext("1"));
    const json = (await response.json()) as { success: boolean; data: null };

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toBeNull();
    expect(mockDb.patient.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });
});
