import { getOrderStatusAPI, searchDriverCurrentOrderAPI } from '@/api/order'
import { useOrderStore } from '@/stores/modules/order'
const orderStore = useOrderStore()

export const useOrderCom = () => {
  async function ensureCurrentOrder() {
    if (!orderStore.currentOrderInfo?.isHasCurrentOrder) {
      const dco = await searchDriverCurrentOrderAPI()
      if (dco.data) {
        orderStore.setCurrentOrderInfo(dco.data)
      }
    }
  }

  async function refreshOrderStatus() {
    if (!orderStore.currentOrderInfo?.orderId) return

    const res = await getOrderStatusAPI(orderStore.currentOrderInfo.orderId)
    orderStore.setCurrentOrderStatus(res.data)
    console.log('当前订单状态：', orderStore.currentOrderInfo.status)
  }
  return { ensureCurrentOrder, refreshOrderStatus }
}
