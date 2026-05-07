import type {
  AssignedOrderVo,
  CalculateDrivingLineForm,
  CurrentOrderInfo,
  DriverOrderDetail,
  DrivingLine,
  GetPickupInfoForm,
  NewOrderData,
  Order,
  OrderFeeForm,
  OrderInfo,
  PageVo,
  PickupInfoVo,
  StartDriveForm,
  UpdateOrderCartForm,
} from '@/types/order'
import { http } from '@/utils/http'

/**
 * 查询订单状态
 * @param orderId
 * @returns
 */
export const getOrderStatusAPI = (orderId: string) => {
  return http<number>({
    method: 'GET',
    url: `/order/getOrderStatus/${orderId}`,
  })
}

/**
 * 获取redis中订单数据
 * @returns
 */
export const findNewOrderQueueDataAPI = () => {
  return http<NewOrderData[]>({
    method: 'GET',
    url: '/order/findNewOrderQueueData',
  })
}

/**
 * 司机抢单
 * @param orderId
 * @returns
 */
export const robNewOrderAPI = (orderId: string) => {
  return http<boolean>({
    method: 'GET',
    url: `/order/robNewOrder/${orderId}`,
  })
}

/**
 * 司机端查找当前订单
 * @returns
 */
export const searchDriverCurrentOrderAPI = () => {
  return http<CurrentOrderInfo>({
    method: 'GET',
    url: '/order/searchDriverCurrentOrder',
  })
}
export const getPickupInfoAPI = (data: GetPickupInfoForm) => {
  return http<PickupInfoVo>({
    method: 'POST',
    url: '/order/getPickupInfo',
    data,
  })
}
/**
 * 获取订单信息
 * @param orderId
 * @returns
 */
export const getOrderInfoAPI = (orderId: string) => {
  return http<OrderInfo>({
    method: 'GET',
    url: `/order/getOrderInfo/${orderId}`,
  })
}

/**
 * 计算最佳驾驶线路
 * @param data
 * @returns
 */
export const calculateDrivingLineAPI = (data: CalculateDrivingLineForm) => {
  return http<DrivingLine>({
    method: 'POST',
    url: '/order/calculateDrivingLine',
    data,
  })
}

/**
 * 司机到达代驾起始地点
 * @param orderId
 * @returns
 */
export const driverArriveStartLocationAPI = (orderId: string) => {
  return http<boolean>({
    method: 'GET',
    url: `/order/driverArriveStartLocation/${orderId}`,
  })
}

/**
 * 更新代驾车辆信息
 * @param data
 * @returns
 */
export const updateOrderCartAPI = (data: UpdateOrderCartForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/order/updateOrderCart',
    data,
  })
}

/**
 * 开始代驾服务
 * @param data
 * @returns
 */
export const startDriveAPI = (data: StartDriveForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/order/startDrive',
    data,
  })
}

/**
 * 结束代驾服务更新订单账单
 * @param data
 * @returns
 */
export const endDriveAPI = (data: OrderFeeForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/order/endDrive',
    data,
  })
}

/**
 * 司机发送账单信息
 * @param orderId
 * @returns
 */
export const sendOrderBillInfoAPI = (orderId: string) => {
  return http<boolean>({
    method: 'GET',
    url: `/order/sendOrderBillInfo/${orderId}`,
  })
}

/**
 * 司机的订单列表分页查询
 * @param page
 * @param limit
 * @returns
 */
export const findDriverOrderPageAPI = (page: number, limit: number) => {
  return http<PageVo<Order>>({
    method: 'GET',
    url: `/order/findDriverOrderPage/${page}/${limit}`,
  })
}

export const changeOrderStatusAPI = (params: { orderId: string; orderStatus: string }) => {
  return http<boolean>({
    url: '/order/changeOrderStatus',
    method: 'POST',
    params,
  })
}

export const getOrderDetailAPI = (orderId: string) => {
  return http<DriverOrderDetail>({
    url: `/order/getOrderDetail/${orderId}`,
    method: 'GET',
  })
}

// 获取派单信息
export const getAssignedOrderAPI = () => {
  return http<AssignedOrderVo>({
    url: '/order/getAssignedOrder',
    method: 'GET',
  })
}

// 根据OrderId获取派单信息
export const getAssignedOrderByIdAPI = (orderId: string) => {
  return http<AssignedOrderVo>({
    url: `/order/getAssignedOrderById/${orderId}`,
    method: 'GET',
  })
}

// 司机接单
export const acceptAssignedOrderAPI = (orderId: string) => {
  return http<boolean>({
    url: `/order/acceptAssignedOrder/${orderId}`,
    method: 'POST',
  })
}

// 司机拒单
export const rejectOrderAPI = (orderId: string) => {
  return http<boolean>({
    url: `/order/rejectOrder/${orderId}`,
    method: 'POST',
  })
}
