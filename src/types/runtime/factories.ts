// factories.ts
import type {
  CalculateDrivingLineForm,
  CurrentOrderInfo,
  CustomerInfo,
  DriverInfo,
  DriverOrderDetail,
  DrivingLine,
  DrivingLineVo,
  GetPickupInfoForm,
  NewOrderData,
  OrderBill,
  OrderFeeForm,
  OrderProfitsharing,
  PageVo,
  PickupInfoVo,
  StartDriveForm,
  UpdateOrderCartForm,
} from '@/types/order'

// 通用 merge 工具
const merge = <T>(defaults: T, patch?: Partial<T>): T => {
  return Object.assign({}, defaults, patch)
}

// ============ 生成默认对象（工厂） ============

// 获取司机到乘客信息表单
export const createGetPickupInfoForm = (v?: Partial<GetPickupInfoForm>): GetPickupInfoForm =>
  merge(
    {
      orderId: '',
      driverLongitude: 0,
      driverLatitude: 0,
      customerStartOrEnd: 0,
    },
    v,
  )

// 驾驶路线信息
export const createDrivingLineVo = (v?: Partial<DrivingLineVo>): DrivingLineVo =>
  merge(
    {
      distance: 0,
      duration: 0,
      polyline: [],
    },
    v,
  )

// 接乘信息
export const createPickupInfoVo = (v?: Partial<PickupInfoVo>): PickupInfoVo =>
  merge(
    {
      drivingLineVo: createDrivingLineVo(),
      customerStartAddress: '',
      customerStartLng: 0,
      customerStartLat: 0,
      customerPhone: '',
      customerEndAddress: '',
      customerEndLng: 0,
      customerEndLat: 0,
      startOrEnd: 0,
    },
    v,
  )

// 司机端订单明细
export const createDriverOrderDetail = (v?: Partial<DriverOrderDetail>): DriverOrderDetail =>
  merge(
    {
      customerAvatar: '',
      customerName: '',
      phone: '',
      startAddress: '',
      endAddress: '',
      createTime: '',
      favourFee: '0.00',
      distanceFee: '0.00',
      waitFee: '0.00',
      tollFee: '0.00',
      parkingFee: '0.00',
      otherFee: '0.00',
      longDistanceFee: '0.00',
      rewardFee: '0.00',
      couponAmount: '0.00',
      totalAmount: '0.00',
      payAmount: '0.00',
    },
    v,
  )

// 新订单数据
export const createNewOrderData = (v?: Partial<NewOrderData>): NewOrderData =>
  merge(
    {
      orderId: '',
      startLocation: '',
      endLocation: '',
      expectAmount: 0,
      expectDistance: 0,
      distance: 0,
      expectTime: 0,
      favourFee: 0,
      createTime: '',
    },
    v,
  )

// 当前订单
export const createCurrentOrderInfo = (v?: Partial<CurrentOrderInfo>): CurrentOrderInfo =>
  merge(
    {
      orderId: '',
      status: 0,
      isHasCurrentOrder: false,
    },
    v,
  )

// 订单账单
export const createOrderBill = (v?: Partial<OrderBill>): OrderBill =>
  merge(
    {
      totalAmount: 0,
      payAmount: 0,
      distanceFee: 0,
      waitFee: 0,
      tollFee: 0,
      parkingFee: 0,
      otherFee: 0,
      longDistanceFee: 0,
      favourFee: 0,
      rewardFee: 0,
      couponAmount: 0,
      baseDistance: 0,
      baseDistanceFee: 0,
      exceedDistance: 0,
      exceedDistancePrice: 0,
      baseWaitMinute: 0,
      exceedWaitMinute: 0,
      exceedWaitMinutePrice: 0,
      baseLongDistance: 0,
      exceedLongDistance: 0,
      exceedLongDistancePrice: 0,
    },
    v,
  )

// 分账信息
export const createOrderProfitsharing = (v?: Partial<OrderProfitsharing>): OrderProfitsharing =>
  merge(
    {
      orderAmount: 0,
      paymentRate: 0,
      paymentFee: 0,
      driverTaxRate: 0,
      driverTaxFee: 0,
      platformIncome: 0,
      driverIncome: 0,
      status: 0,
    },
    v,
  )

// 司机信息
export const createDriverInfo = (v?: Partial<DriverInfo>): DriverInfo =>
  merge(
    {
      wxOpenId: '',
      name: '',
      phone: '',
      gender: '',
      avatarUrl: '',
      driverLicenseAge: 0,
      orderCount: 0,
      score: 0,
    },
    v,
  )

// 客户信息
export const createCustomerInfo = (v?: Partial<CustomerInfo>): CustomerInfo =>
  merge(
    {
      wxOpenId: '',
      nickname: '',
      gender: '',
      avatarUrl: '',
      phone: '',
    },
    v,
  )

// 驾驶路线
export const createDrivingLine = (v?: Partial<DrivingLine>): DrivingLine =>
  merge(
    {
      distance: 0,
      duration: 0,
      polyline: [],
    },
    v,
  )

// 计算驾驶路线表单
export const createCalculateDrivingLineForm = (
  v?: Partial<CalculateDrivingLineForm>,
): CalculateDrivingLineForm =>
  merge(
    {
      startPointLongitude: 0,
      startPointLatitude: 0,
      endPointLongitude: 0,
      endPointLatitude: 0,
    },
    v,
  )

// 更新车辆
export const createUpdateOrderCartForm = (v?: Partial<UpdateOrderCartForm>): UpdateOrderCartForm =>
  merge(
    {
      orderId: '',
      driverId: 0,
      carLicense: '',
      carType: '',
      carFrontUrl: '',
      carBackUrl: '',
    },
    v,
  )

// 开始代驾
export const createStartDriveForm = (v?: Partial<StartDriveForm>): StartDriveForm =>
  merge(
    {
      orderId: '',
      driverId: 0,
    },
    v,
  )

// 费用表单
export const createOrderFeeForm = (v?: Partial<OrderFeeForm>): OrderFeeForm =>
  merge(
    {
      orderId: '',
      driverId: 0,
      tollFee: 0,
      parkingFee: 0,
      otherFee: 0,
    },
    v,
  )

// 分页
export const createPageVo = <T>(records: T[] = [], v?: Partial<PageVo<T>>): PageVo<T> =>
  merge(
    {
      page: 1,
      limit: 10,
      pages: 1,
      total: 0,
      records,
    },
    v,
  )
