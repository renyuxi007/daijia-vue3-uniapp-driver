import type {
  AssignedOrderVo,
  CurrentOrderInfo,
  NewOrderData
} from '@/types/order'
import { createSecureStorage } from '@/utils/persistStorage'
import { defineStore } from 'pinia'
import { ref } from 'vue'
// 用户订单状态
const EXPIRE_TIME = 24 * 60 * 1000
export const useOrderStore = defineStore(
  'order',
  () => {
    const orderData = ref<AssignedOrderVo | null>(null)
    const currentOrderInfo = ref<CurrentOrderInfo | null>(null)

    const setOrderData = (order: AssignedOrderVo) => {
      orderData.value = order
    }
    const setCurrentOrderInfo = (coi: CurrentOrderInfo) => {
      currentOrderInfo.value = coi
    }

    const setCurrentOrderStatus = (status: number) => {
      if (currentOrderInfo.value) {
        currentOrderInfo.value.status = status
      }
    }

    return {
      orderData,
      currentOrderInfo,
      setOrderData,
      setCurrentOrderInfo,
      setCurrentOrderStatus
    }
  },
  {
    persist: {
      storage: createSecureStorage(EXPIRE_TIME)
    }
  }
)
