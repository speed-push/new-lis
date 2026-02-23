/**
 * 校验 Schema 统一导出
 * 包含各实体的创建/更新校验及 z.infer 推断类型
 */
export {
  createPatientSchema,
  updatePatientSchema,
  type CreatePatientInput,
  type UpdatePatientInput,
} from "./patient";

export {
  createReportSchema,
  updateReportSchema,
  type CreateReportInput,
  type UpdateReportInput,
} from "./report";

export { loginSchema, type LoginInput } from "./auth";
