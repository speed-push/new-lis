import { describe, it, expect } from "vitest";
import {
  createPatientSchema,
  createReportSchema,
  loginSchema,
} from "@/lib/validations";

describe("Zod Schemas", () => {
  it("createPatientSchema 对合法数据校验通过", () => {
    const result = createPatientSchema.safeParse({
      name: "赵六",
      age: 28,
      gender: "female",
      phone: "13912345678",
    });

    expect(result.success).toBe(true);
  });

  it("createPatientSchema 对非法数据校验失败", () => {
    const result = createPatientSchema.safeParse({
      name: "",
      age: 200,
      gender: "male",
      phone: "123",
    });

    expect(result.success).toBe(false);
  });

  it("createReportSchema 对合法数据校验通过", () => {
    const result = createReportSchema.safeParse({
      patientId: 1,
      sampleType: "血液",
      testItem: "血常规",
      doctorName: "王医生",
    });

    expect(result.success).toBe(true);
  });

  it("createReportSchema 对非法数据校验失败", () => {
    const result = createReportSchema.safeParse({
      patientId: 0,
      sampleType: "未知",
      testItem: "",
      doctorName: "",
    });

    expect(result.success).toBe(false);
  });

  it("loginSchema 需要有效邮箱和密码", () => {
    const ok = loginSchema.safeParse({
      email: "admin@lis.com",
      password: "admin123",
    });
    const fail = loginSchema.safeParse({
      email: "invalid",
      password: "",
    });

    expect(ok.success).toBe(true);
    expect(fail.success).toBe(false);
  });
});
