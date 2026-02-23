/**
 * 全局类型定义
 * API 统一返回格式等
 */

/** API 成功响应：{ success: true, data: T } */
export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

/** API 错误响应：{ success: false, error: string } */
export type ApiErrorResponse = {
  success: false;
  error: string;
};

/** API 统一响应格式 */
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/** 分页列表响应：{ success: true, data: T[], total, page, pageSize } */
export type ApiPaginatedResponse<T> = ApiSuccessResponse<T[]> & {
  total: number;
  page: number;
  pageSize: number;
};

/** 类型守卫：判断是否为成功响应 */
export function isApiSuccess<T>(
  res: ApiResponse<T>
): res is ApiSuccessResponse<T> {
  return res.success === true;
}

/** 类型守卫：判断是否为错误响应 */
export function isApiError<T>(res: ApiResponse<T>): res is ApiErrorResponse {
  return res.success === false;
}
