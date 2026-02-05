<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import dayjs from 'dayjs'
  import type { DriverOrderDetail } from '@/types/order'
  import { changeOrderStatusAPI, getOrderDetailAPI } from '@/api/order'
  import { useOrderStore } from '@/stores/modules/order'

  const orderStore = useOrderStore()
  const queryParams = defineProps<{
    orderId: number
  }>()

  const orderDetail = ref<DriverOrderDetail>({
    customerAvatar: 'https://picsum.photos/100/100?random=1',
    customerName: '张先生',
    phone: '13733355612',
    startAddress: '北京市朝阳区三里屯SOHO',
    endAddress: '北京市海淀区中关村软件园',
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    distanceFee: '45.00',
    waitFee: '8.00',
    tollFee: '10.00',
    parkingFee: '5.00',
    otherFee: '0.00',
    longDistanceFee: '15.00',
    favourFee: '5.00',
    rewardFee: '3.00',
    couponAmount: '10.00',
    totalAmount: '83.00',
    payAmount: '65.00'
  })

  onMounted(async () => {
    // TODO: 从接口获取订单详情数据
    let orderId = 0
    if (queryParams.orderId) {
      orderId = queryParams.orderId
    } else {
      orderId = orderStore.currentOrderInfo?.orderId!
    }
    console.log('orderId', orderId)
    const res = await getOrderDetailAPI(orderId)
    console.log('orderDetail', res.data)
    if (res.data) {
      orderDetail.value = res.data
    } else {
      uni.showToast({
        icon: 'error',
        title: '订单详情获取失败~'
      })
    }
  })

  const handleSendOrderBillInfo = () => {
    // 发送订单账单信息（其实就是改变当前订单的状态为 UNPAID）

    uni.switchTab({ url: '/pages/index/index' })
  }
  const handlePhoneCall = () => {
    console.log('打电话')
    uni.makePhoneCall({
      phoneNumber: '13733355612'
    })
  }
</script>

<template>
  <view class="order-detail-page">
    <!-- 司机信息卡片 -->
    <view class="driver-card">
      <view class="driver-info">
        <image
          class="driver-avatar"
          :src="orderDetail.customerAvatar"
          mode="aspectFill"
        ></image>
        <view class="driver-text">
          <text class="driver-name">{{ orderDetail.customerName }}</text>
          <text class="driver-experience">
            {{ orderDetail.phone }}
          </text>
        </view>
        <view class="call" @tap="handlePhoneCall">
          <text class="iconfont icon-dianhua"></text>
        </view>
      </view>

      <!-- 行程信息 -->
      <view class="trip-info">
        <view class="location-item">
          <view class="location-icon start-icon"></view>
          <text class="location-text">{{ orderDetail.startAddress }}</text>
        </view>
        <view class="location-item">
          <view class="location-icon end-icon"></view>
          <text class="location-text">{{ orderDetail.endAddress }}</text>
        </view>
      </view>

      <!-- 订单时间 -->
      <view class="order-time">
        <text class="time-label">下单时间：</text>
        <text class="time-value">{{ orderDetail.createTime }}</text>
      </view>
    </view>

    <!-- 费用明细 -->
    <view class="fee-detail-card">
      <view class="card-title">费用明细</view>
      <view class="fee-list">
        <view class="fee-item">
          <text class="fee-label">里程费</text>
          <text class="fee-value">¥{{ orderDetail.distanceFee }}</text>
        </view>
        <view class="fee-item">
          <text class="fee-label">等时费用</text>
          <text class="fee-value">¥{{ orderDetail.waitFee }}</text>
        </view>
        <view class="fee-item">
          <text class="fee-label">路桥费</text>
          <text class="fee-value">¥{{ orderDetail.tollFee }}</text>
        </view>
        <view class="fee-item">
          <text class="fee-label">停车费</text>
          <text class="fee-value">¥{{ orderDetail.parkingFee }}</text>
        </view>
        <view class="fee-item">
          <text class="fee-label">其他费用</text>
          <text class="fee-value">¥{{ orderDetail.otherFee }}</text>
        </view>
        <view class="fee-item">
          <text class="fee-label">远程费</text>
          <text class="fee-value">¥{{ orderDetail.longDistanceFee }}</text>
        </view>
        <view class="fee-item highlight">
          <text class="fee-label">客户好处费</text>
          <text class="fee-value">-¥{{ orderDetail.favourFee }}</text>
        </view>
        <view class="fee-item highlight">
          <text class="fee-label">系统奖励费</text>
          <text class="fee-value">-¥{{ orderDetail.rewardFee }}</text>
        </view>
        <view class="fee-item highlight">
          <text class="fee-label">优惠券金额</text>
          <text class="fee-value">-¥{{ orderDetail.couponAmount }}</text>
        </view>
        <view class="fee-divider"></view>
        <view class="fee-item total">
          <text class="fee-label">总费用</text>
          <text class="fee-value">¥{{ orderDetail.totalAmount }}</text>
        </view>
        <view class="fee-item final">
          <text class="fee-label">应付费用</text>
          <text class="fee-value primary">¥{{ orderDetail.payAmount }}</text>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-actions">
      <u-button
        type="default"
        :disabled="true"
        shape="circle"
        custom-class="order-state-btn"
      >
        返回
      </u-button>
      <u-button
        type="primary"
        shape="circle"
        custom-class="take-order-btn"
        :throttle-time="200"
        @click="handleSendOrderBillInfo"
      >
        发送订单
      </u-button>
    </view>
  </view>
</template>

<style scoped lang="scss">
  @import '@/static/fonts/iconfont.css';
  :deep(.order-state-btn) {
    width: 300rpx !important;
  }
  :deep(.take-order-btn) {
    width: 300rpx !important;
  }
  .order-detail-page {
    min-height: 100vh;
    background-color: #f5f5f5;
    padding-bottom: 180rpx;
  }

  .driver-card {
    background: #fff;
    margin: 20rpx;
    padding: 30rpx;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  }

  .driver-info {
    display: flex;
    align-items: center;
    margin-bottom: 30rpx;
    .call {
      font-weight: bold;
      color: #ffffff;
      width: 66rpx;
      height: 66rpx;
      border-radius: 50%;
      background-color: rgba(1, 99, 255, 0.7);
      text-align: center;
      line-height: 66rpx;
      margin-left: 40rpx;
    }
  }

  .driver-avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    margin-right: 20rpx;
  }

  .driver-text {
    display: flex;
    flex-direction: column;
  }

  .driver-name {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 8rpx;
  }

  .driver-experience {
    font-size: 25rpx;
    color: #999;
  }

  .trip-info {
    margin-bottom: 30rpx;
  }

  .location-item {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .location-icon {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  .start-icon {
    background-color: #5ac725;
  }

  .end-icon {
    background-color: #ff6034;
  }

  .location-text {
    font-size: 28rpx;
    color: #333;
    line-height: 1.5;
  }

  .order-time {
    padding-top: 20rpx;
    border-top: 1rpx solid #f0f0f0;
    font-size: 24rpx;
  }

  .time-label {
    color: #999;
  }

  .time-value {
    color: #666;
  }

  .fee-detail-card {
    background: #fff;
    margin: 20rpx;
    padding: 30rpx;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  }

  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 30rpx;
  }

  .fee-list {
    display: flex;
    flex-direction: column;
  }

  .fee-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 0;
    font-size: 28rpx;

    &.highlight {
      .fee-value {
        color: #ff6034;
      }
    }

    &.total {
      font-weight: bold;
      padding-top: 30rpx;
    }

    &.final {
      font-size: 32rpx;
      font-weight: bold;
      padding-top: 20rpx;
    }
  }

  .fee-label {
    color: #666;
  }

  .fee-value {
    color: #333;

    &.primary {
      color: #ff6034;
      font-size: 36rpx;
    }
  }

  .fee-divider {
    height: 1rpx;
    background-color: #f0f0f0;
    margin: 20rpx 0;
  }

  .bottom-actions {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    padding: 20rpx 30rpx;
    box-shadow: 0 -4rpx 12rpx rgba(0, 0, 0, 0.05);
    display: flex;
    gap: 20rpx;
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  }

  .back-btn {
    flex: 1;
  }

  .pay-btn {
    flex: 1;
  }
</style>
