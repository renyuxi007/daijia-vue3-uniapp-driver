/**
 * 分页数据响应类型
 */
export interface PageVo<T = any> {
  /** 当前页码 */
  page: number
  /** 每页记录数 */
  limit: number
  /** 总页数 */
  pages: number
  /** 总条目数 */
  total: number
  /** 数据列表 */
  records: T[]
}

// =============================
// HTTP 请求封装
// =============================
export type Data<T> = {
  code: string
  message: string
  data: T
}
