/**
 * 检验单实体创建/更新校验规则
 */
import { z } from "zod";

/** 样本类型枚举 */
const sampleTypeEnum = z.enum(["血液", "尿液", "分泌物", "粪便", "其他"]);

/** 检验单状态枚举 */
const statusEnum = z.enum([
  "pending",
  "in_progress",
  "completed",
  "abnormal",
]);

/** 创建检验单校验 Schema */
export const createReportSchema = z.object({
  patientId: z.number().int().positive("患者 ID 必须为正整数"),
  sampleType: sampleTypeEnum,
  testItem: z.string().min(1, "检验项目不能为空"),
  doctorName: z.string().min(1, "送检医生不能为空"),
});

/** 更新检验单校验 Schema（支持更新 status 和 resultData） */
export const updateReportSchema = z.object({
  status: statusEnum.optional(),
  resultData: z.string().nullable().optional(),
});

/** 创建检验单入参类型 */
export type CreateReportInput = z.infer<typeof createReportSchema>;

/** 更新检验单入参类型 */
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
