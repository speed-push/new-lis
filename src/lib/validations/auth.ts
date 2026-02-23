/**
 * 认证相关校验规则
 */
import { z } from "zod";

/** 登录校验 Schema */
export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(1, "密码不能为空"),
});

/** 登录入参类型 */
export type LoginInput = z.infer<typeof loginSchema>;
