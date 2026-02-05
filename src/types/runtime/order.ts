// 订单状态枚举（带中文标签）
export enum OrderStatus {
  WAITING_ACCEPT = 1, // 等待接单
  ACCEPTED = 2, // 已接单
  DRIVER_ARRIVED = 3, // 司机已到达
  UPDATE_CART_INFO = 4, // 更新代驾车辆信息
  START_SERVICE = 5, // 开始服务
  END_SERVICE = 6, // 结束服务
  UNPAID = 7, // 待付款
  PAID = 8, // 已付款
  FINISH = 9, // 完成
  CUSTOMER_CANCEL_ORDER = 10, // 乘客撤单
  DRIVER_CANCEL_ORDER = 11, // 司机撤单
  SYSTEM_CANCEL_ORDER = 12, // 系统撤单，15分钟订单未被司机接单，自动撤单
  INCIDENT = 13, // 事故关闭
  NULL_ORDER = -100 // 不存在
}

// 状态映射到中文显示文本
export const OrderStatusText = {
  [OrderStatus.WAITING_ACCEPT]: '等待接单',
  [OrderStatus.ACCEPTED]: '已接单',
  [OrderStatus.DRIVER_ARRIVED]: '司机已到达',
  [OrderStatus.UPDATE_CART_INFO]: '更新代驾车辆信息',
  [OrderStatus.START_SERVICE]: '开始服务',
  [OrderStatus.END_SERVICE]: '结束服务',
  [OrderStatus.UNPAID]: '待付款',
  [OrderStatus.PAID]: '已付款',
  [OrderStatus.FINISH]: '完成',
  [OrderStatus.CUSTOMER_CANCEL_ORDER]: '乘客撤单',
  [OrderStatus.DRIVER_CANCEL_ORDER]: '司机撤单',
  [OrderStatus.SYSTEM_CANCEL_ORDER]: '系统撤单',
  [OrderStatus.INCIDENT]: '事故关闭',
  [OrderStatus.NULL_ORDER]: '不存在'
} as const

// 状态分组
export const OrderStatusGroups = {
  IN_PROGRESS: [
    OrderStatus.WAITING_ACCEPT,
    OrderStatus.ACCEPTED,
    OrderStatus.DRIVER_ARRIVED,
    OrderStatus.UPDATE_CART_INFO,
    OrderStatus.START_SERVICE,
    OrderStatus.END_SERVICE,
    OrderStatus.UNPAID
  ],

  // 已完成状态
  COMPLETED: [OrderStatus.PAID, OrderStatus.FINISH],

  // 已取消状态
  CANCELLED: [
    OrderStatus.CUSTOMER_CANCEL_ORDER,
    OrderStatus.DRIVER_CANCEL_ORDER,
    OrderStatus.SYSTEM_CANCEL_ORDER,
    OrderStatus.INCIDENT,
    OrderStatus.NULL_ORDER
  ]
}

// 类型守卫函数
export const isOrderInProgress = (status: OrderStatus): boolean =>
  OrderStatusGroups.IN_PROGRESS.includes(status)

export const isOrderCompleted = (status: OrderStatus): boolean =>
  OrderStatusGroups.COMPLETED.includes(status)

export const isOrderCancelled = (status: OrderStatus): boolean =>
  OrderStatusGroups.CANCELLED.includes(status)
