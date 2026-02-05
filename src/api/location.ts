import type {
  UpdateDriverLocationForm,
  UpdateOrderLocationForm,
  OrderServiceLocationForm
} from '@/types/location'
import { http } from '@/utils/http'

/**
 * 开启接单服务：更新司机经纬度位置
 * @param data
 * @returns
 */
export const updateDriverLocationAPI = (data: UpdateDriverLocationForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/location/updateDriverLocation',
    data
  })
}

/**
 * 司机赶往代驾起始点：更新订单位置到Redis缓存
 * @param data
 * @returns
 */
export const updateOrderLocationToCacheAPI = (
  data: UpdateOrderLocationForm
) => {
  return http<boolean>({
    method: 'POST',
    url: '/location/updateOrderLocationToCache',
    data
  })
}

/**
 * 开始代驾服务：保存代驾服务订单位置
 * @param data
 * @returns
 */
export const saveOrderServiceLocationAPI = (
  data: OrderServiceLocationForm[]
) => {
  return http<boolean>({
    method: 'POST',
    url: '/location/saveOrderServiceLocation',
    data
  })
}
