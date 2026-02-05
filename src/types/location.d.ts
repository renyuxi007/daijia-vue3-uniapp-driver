// 更新司机位置表单
export interface UpdateDriverLocationForm {
  driverId: number
  longitude: number
  latitude: number
}

// 更新订单位置表单
export interface UpdateOrderLocationForm {
  orderId: number
  longitude: number
  latitude: number
}

// 订单服务位置表单
export interface OrderServiceLocationForm {
  orderId: number
  longitude: number
  latitude: number
}
