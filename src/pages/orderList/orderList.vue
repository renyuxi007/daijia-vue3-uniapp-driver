<template>
  <view class="order-list-container">
    <scroll-view
      scroll-y
      class="scroll-view"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherlowerloading="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <view class="order-list">
        <view
          v-for="order in orderList"
          :key="order.id"
          class="order-item"
          @click="goToOrderDetail(order.id)"
        >
          <!-- 订单状态和预估费用 -->
          <view class="order-header">
            <view
              class="order-status"
              :class="{ 'status-finished': isFinishedOrder(order.status) }"
            >
              {{ getOrderStatusText(order.status) }}
            </view>
            <view class="order-price">¥{{ order.estimatedAmount }}</view>
          </view>

          <!-- 起始地址和目的地址 -->
          <view class="order-address">
            <view class="address-item">
              <view class="address-icon start-icon"></view>
              <view class="address-text">{{ order.startAddress }}</view>
            </view>
            <view class="address-line"></view>
            <view class="address-item">
              <view class="address-icon end-icon"></view>
              <view class="address-text">{{ order.endAddress }}</view>
            </view>
          </view>

          <!-- 订单时间 -->
          <view class="order-time">
            {{ formatOrderTime(order.createTime) }}
          </view>
        </view>

        <!-- 空状态 -->
        <view v-if="orderList.length === 0 && !loading" class="empty-state">
          <text class="empty-text">暂无订单</text>
        </view>

        <!-- 加载更多 -->
        <view v-if="loading" class="loading-more">
          <view class="loading-spinner"></view>
          <text class="loading-text">加载中...</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import dayjs from 'dayjs'

  interface Order {
    id: number
    status: number
    estimatedAmount: string
    startAddress: string
    endAddress: string
    createTime: string
  }

  const orderList = ref<Order[]>([])
  const refreshing = ref(false)
  const loading = ref(false)
  const page = ref(1)
  const pageSize = 10

  // 获取订单列表
  const fetchOrderList = async (isRefresh = false) => {
    if (loading.value) return

    loading.value = true

    try {
      // TODO: 替换为实际API调用
      // const res = await http.get('/order/list', { page: page.value, pageSize })

      // 模拟数据
      const mockData: Order[] = Array.from({ length: 5 }, (_, i) => ({
        id: (page.value - 1) * pageSize + i + 1,
        status: Math.floor(Math.random() * 5) + 1,
        estimatedAmount: (Math.random() * 100 + 20).toFixed(2),
        startAddress: '北京市朝阳区建国路88号SOHO现代城',
        endAddress: '北京市海淀区中关村大街1号',
        createTime: dayjs().subtract(i, 'day').format('YYYY-MM-DD HH:mm:ss')
      }))

      if (isRefresh) {
        orderList.value = mockData
      } else {
        orderList.value.push(...mockData)
      }
    } catch (error) {
      uni.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      loading.value = false
      refreshing.value = false
    }
  }

  // 下拉刷新
  const onRefresh = async () => {
    refreshing.value = true
    page.value = 1
    await fetchOrderList(true)
  }

  // 上拉加载更多
  const onLoadMore = () => {
    page.value++
    fetchOrderList()
  }

  // 判断是否为已完成订单
  const isFinishedOrder = (status: number): boolean => {
    return status === 5 || status === 6
  }

  // 获取订单状态文本
  const getOrderStatusText = (status: number): string => {
    const statusMap: Record<number, string> = {
      1: '待接单',
      2: '已接单',
      3: '司机已到达',
      4: '服务中',
      5: '已完成',
      6: '已取消'
    }
    return statusMap[status] || '未知状态'
  }

  // 格式化订单时间
  const formatOrderTime = (time: string): string => {
    return dayjs(time).format('MM月DD日 HH:mm')
  }

  // 跳转到订单详情
  const goToOrderDetail = (orderId: number) => {
    uni.navigateTo({
      url: `/pages/orderDetail/orderDetail?id=${orderId}`
    })
  }

  onMounted(() => {
    fetchOrderList()
  })
</script>

<style lang="scss" scoped>
  .order-list-container {
    height: 100vh;
    background-color: #f5f5f5;
  }

  .scroll-view {
    height: 100%;
  }

  .order-list {
    padding: 20rpx;
  }

  .order-item {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);

    &:active {
      opacity: 0.8;
    }
  }

  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
  }

  .order-status {
    font-size: 28rpx;
    font-weight: 600;
    color: #ff6b00;

    &.status-finished {
      color: #999999;
    }
  }

  .order-price {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
  }

  .order-address {
    margin-bottom: 16rpx;
  }

  .address-item {
    display: flex;
    align-items: flex-start;
    align-items: center;
    margin-bottom: 8rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .address-icon {
    width: 24rpx;
    height: 24rpx;
    border-radius: 50%;
    margin-right: 16rpx;
    margin-top: 4rpx;
    flex-shrink: 0;
  }

  .start-icon {
    background-color: #52c41a;
  }

  .end-icon {
    background-color: #ff6b00;
  }

  .address-line {
    width: 2rpx;
    height: 10rpx;
    background-color: #d9d9d9;
    margin-left: 11rpx;
  }

  .address-text {
    flex: 1;
    font-size: 28rpx;
    color: #666666;
    line-height: 1.5;
  }

  .order-time {
    font-size: 24rpx;
    color: #999999;
    text-align: right;
  }

  .empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 200rpx 0;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999999;
  }

  .loading-more {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 40rpx 0;
  }

  .loading-spinner {
    width: 40rpx;
    height: 40rpx;
    border: 4rpx solid #f3f3f3;
    border-top: 4rpx solid #ff6b00;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .loading-text {
    font-size: 24rpx;
    color: #999999;
    margin-left: 16rpx;
  }
</style>
