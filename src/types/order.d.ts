/* 司机接单后获取司机到乘客起点相关信息的参数 */
export interface GetPickupInfoForm {
  orderId: string
  driverLongitude: number
  driverLatitude: number
  // 1 表示计算司机到乘客起点的路线， 2 表示计算司机到乘客终点的路线
  customerStartOrEnd: number
}
export interface PickupInfoVo {
  /** 驾驶路线信息 */
  drivingLineVo: DrivingLineVo
  /** 乘客起点位置描述（如：xx小区南门） */
  customerStartAddress: string
  /** 乘客起点经度 */
  customerStartLng: number
  /** 乘客起点纬度 */
  customerStartLat: number
  /** 乘客终点位置描述（如：xx小区南门） */
  customerEndAddress: string
  /** 乘客终点经度 */
  customerEndLng: number
  /** 乘客终点纬度 */
  customerEndLat: number
  /** 乘客电话 */
  customerPhone: string
  /**1为司机到乘客起点 2为司机到乘客终点 */
  startOrEnd: number
}

export interface DrivingLineVo {
  /** 方案总距离，单位：千米 */
  distance: number
  /** 方案估算时间（结合路况），单位：分钟 */
  duration: number
  /** 方案路线坐标点串 */
  polyline: any[] // 或 string[]，取决于后端返回的 JSON 格式
}

/**
 * 司机端订单明细
 * 对应后端 DriverOrderDetailVo
 */
export type DriverOrderDetail = {
  orderNo?: string
  status?: number
  customerAvatar?: string
  customerName?: string
  phone?: string
  startAddress?: string
  endAddress?: string
  createTime?: string
  favourFee?: string
  distanceFee?: string
  waitFee?: string
  tollFee?: string
  parkingFee?: string
  otherFee?: string
  longDistanceFee?: string
  rewardFee?: string
  couponAmount?: string
  totalAmount?: string
  payAmount?: string
}

export interface NewOrderData {
  /** 订单id */
  orderId: string
  /** 起始地点 */
  startLocation: string
  /** 结束地点 */
  endLocation: string
  /** 预估订单金额 */
  expectAmount: number
  /** 预估里程 */
  expectDistance: number
  /** 到你的距离 */
  distance: number
  /** 预估时间 */
  expectTime: number
  /** 顾客好处费 */
  favourFee: number
  /** 下单时间（ISO字符串） */
  createTime: string
}

// 当前订单信息
export interface CurrentOrderInfo {
  orderId: string
  status: number
  isHasCurrentOrder: boolean
}

// 订单账单信息
export interface OrderBill {
  totalAmount: number
  payAmount: number
  distanceFee: number
  waitFee: number
  tollFee: number
  parkingFee: number
  otherFee: number
  longDistanceFee: number
  favourFee: number
  rewardFee: number
  couponAmount: number
  baseDistance: number
  baseDistanceFee: number
  exceedDistance: number
  exceedDistancePrice: number
  baseWaitMinute: number
  exceedWaitMinute: number
  exceedWaitMinutePrice: number
  baseLongDistance: number
  exceedLongDistance: number
  exceedLongDistancePrice: number
}

// 订单分账信息
export interface OrderProfitsharing {
  orderAmount: number
  paymentRate: number
  paymentFee: number
  driverTaxRate: number
  driverTaxFee: number
  platformIncome: number
  driverIncome: number
  status: number
}

// 司机信息
export interface DriverInfo {
  wxOpenId: string
  name: string
  phone: string
  gender: string
  avatarUrl: string
  driverLicenseAge: number
  orderCount: number
  score: number
}

// 客户信息
export interface CustomerInfo {
  wxOpenId: string
  nickname: string
  gender: string
  avatarUrl: string
  phone: string
}

// 订单信息
export interface OrderInfo {
  orderId: string
  orderNo: string
  startLocation: string
  startPointLongitude: number
  startPointLatitude: number
  endLocation: string
  endPointLongitude: number
  endPointLatitude: number
  status: number
  createTime: string
  orderBillVo: OrderBill
  orderProfitsharingVo: OrderProfitsharing
  driverInfoVo: DriverInfo
  customerInfoVo: CustomerInfo
}

//订单列表项
interface Order {
  id: string
  orderNo: string
  status: OrderStatus
  amount: string
  startLocation: string
  endLocation: string
  createTime: string
}

// 驾驶路线信息
export interface DrivingLine {
  distance: number
  duration: number
  polyline: any[] // JSONArray类型在前端通常表示为数组
}

// 计算驾驶路线表单
export interface CalculateDrivingLineForm {
  startPointLongitude: number
  startPointLatitude: number
  endPointLongitude: number
  endPointLatitude: number
}

// 更新订单车辆表单
export interface UpdateOrderCartForm {
  orderId: string
  driverId: number
  carLicense: string
  carType: string
  carFrontUrl: string
  carBackUrl: string
}

// 开始代驾表单
export interface StartDriveForm {
  orderId: string
  driverId: number
}

// 订单费用表单
export interface OrderFeeForm {
  orderId: string
  driverId: number
  tollFee?: number
  parkingFee?: number
  otherFee?: number
}
export function createOrderFeeForm(): OrderFeeForm {
  return {
    orderId: '',
    driverId: 0,
    tollFee: null,
    parkingFee: null,
    otherFee: null,
  }
}

// 司机到达乘客起点函数参数
export interface DriverArriveForm {
  orderId: string
  driverId: number
}

export interface AssignedOrderVo {
  /** 订单ID */
  orderId: string

  /** 订单编号 */
  orderNo: string

  /** 起始地点 */
  startLocation: string

  /** 起始地点经度 */
  startPointLongitude: number

  /** 起始地点纬度 */
  startPointLatitude: number

  /** 结束地点 */
  endLocation: string

  /** 结束地点经度 */
  endPointLongitude: number

  /** 结束地点纬度 */
  endPointLatitude: number

  /** 预估订单金额 */
  expectAmount: number

  /** 预估里程 */
  expectDistance: number

  /** 预估时间（分钟） */
  duration: number

  /** 顾客好处费 */
  favourFee: number

  /** 创建时间 */
  createTime: string

  /** 客户ID */
  customerId: string

  /** 订单状态 */
  status: number

  /** 距离客人距离 */
  distance: number
}
