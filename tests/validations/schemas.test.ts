import { describe, it, expect } from "vitest";
import {
  createPatientSchema,
  createReportSchema,
  loginSchema,
  updatePatientSchema,
  updateReportSchema,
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

  it("createPatientSchema 边界值：年龄最小值和最大值通过", () => {
    const minAgeResult = createPatientSchema.safeParse({
      name: "边界患者A",
      age: 0,
      gender: "male",
      phone: "13800138000",
    });
    const maxAgeResult = createPatientSchema.safeParse({
      name: "边界患者B",
      age: 150,
      gender: "female",
      phone: "13900139000",
    });

    expect(minAgeResult.success).toBe(true);
    expect(maxAgeResult.success).toBe(true);
  });

  it("createPatientSchema 非法手机号格式校验失败", () => {
    const result = createPatientSchema.safeParse({
      name: "手机号错误",
      age: 25,
      gender: "male",
      phone: "0013800138000",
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

  it("createReportSchema 超长字符串仍可通过（当前无长度上限）", () => {
    const longTestItem = "检验项目".repeat(100);
    const longDoctorName = "张医生".repeat(100);
    const result = createReportSchema.safeParse({
      patientId: 1,
      sampleType: "血液",
      testItem: longTestItem,
      doctorName: longDoctorName,
    });

    expect(result.success).toBe(true);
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

  it("updatePatientSchema 允许空对象，拒绝非法字段格式", () => {
    const empty = updatePatientSchema.safeParse({});
    const invalid = updatePatientSchema.safeParse({
      phone: "12345",
    });

    expect(empty.success).toBe(true);
    expect(invalid.success).toBe(false);
  });

  it("updateReportSchema 允许 resultData 为 null，拒绝非法状态", () => {
    const ok = updateReportSchema.safeParse({
      resultData: null,
    });
    const fail = updateReportSchema.safeParse({
      status: "done",
    });

    expect(ok.success).toBe(true);
    expect(fail.success).toBe(false);
  });
});
