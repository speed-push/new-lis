/**
 * 患者实体创建/更新校验规则
 */
import { z } from "zod";

/** 性别枚举 */
const genderEnum = z.enum(["male", "female"]);

/** 中国大陆手机号正则：1 开头，第二位 3-9，共 11 位 */
const phoneRegex = /^1[3-9]\d{9}$/;

/** 创建患者校验 Schema */
export const createPatientSchema = z.object({
  name: z.string().min(1, "姓名不能为空"),
  age: z.number().int().min(0, "年龄不能小于 0").max(150, "年龄不能大于 150"),
  gender: genderEnum,
  phone: z.string().regex(phoneRegex, "请输入正确的手机号"),
});

/** 更新患者校验 Schema（所有字段可选） */
export const updatePatientSchema = createPatientSchema.partial();

/** 创建患者入参类型 */
export type CreatePatientInput = z.infer<typeof createPatientSchema>;

/** 更新患者入参类型 */
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
