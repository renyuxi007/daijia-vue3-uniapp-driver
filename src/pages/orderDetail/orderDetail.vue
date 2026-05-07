<script setup lang="ts">
import { getOrderDetailAPI, sendOrderBillInfoAPI } from '@/api/order'
import { useCountDown } from '@/composables/useCountDown'
import { useOrderStore } from '@/stores/modules/order'
import type { DriverOrderDetail } from '@/types/order'
import { createDriverOrderDetail } from '@/types/runtime/factories'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

const orderStore = useOrderStore()
const { timeStrDownShort, setCountDownOnFinish, resetCountDown } = useCountDown(10, true)

const orderId = ref<string>('0')
const isPayDisabled = ref<boolean>(false)
const isReturnDisabled = ref<boolean>(false)
const isCountDownShow = ref<boolean>(true)
// 订单详情数据
const orderDetail = ref<DriverOrderDetail>(createDriverOrderDetail())

// 📌 发送订单账单信息（其实就是改变当前订单的状态为 UNPAID）
const handleSendOrderBillInfo = async () => {
  const res = await sendOrderBillInfoAPI(orderId.value)
  if (res.data) {
    uni.showToast({
      icon: 'success',
      title: '账单信息发送成功',
    })
    uni.switchTab({ url: '/pages/index/index' })
  } else {
    uni.showToast({
      icon: 'error',
      title: '账单信息发送失败,请重试',
    })
  }
}
// 📌 倒计时完成触发事件
setCountDownOnFinish(() => {
  resetCountDown()
  isCountDownShow.value = false
  handleSendOrderBillInfo()
})
// 📌 返回
const handleBack = () => {
  // 获取当前页面栈
  const pages = getCurrentPages()
  // 如果页面栈长度大于1，说明有上一页
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    // 否则跳转到首页
    uni.navigateTo({ url: '/pages/orderList/orderList' })
  }
}
// 📌 打电话
const handlePhoneCall = () => {
  console.log('打电话')
  uni.makePhoneCall({
    phoneNumber: '13733355612',
  })
}

onLoad(async (options: any) => {
  if (options.orderId) {
    orderId.value = options.orderId.toString()
  } else {
    orderId.value = orderStore.currentOrderInfo?.orderId!
  }
  const res = await getOrderDetailAPI(orderId.value)
  if (res.data) {
    orderDetail.value = res.data
    if (res.data.status && res.data.status >= 7) {
      isPayDisabled.value = true
    } else {
      isReturnDisabled.value = true
    }
  } else {
    uni.showToast({
      icon: 'error',
      title: '订单详情获取失败',
    })
  }
})

onShow(() => {
  uni.hideHomeButton()
  console.log(isPayDisabled.value, isReturnDisabled.value, isCountDownShow.value)
})
</script>

<template>
  <view class="order-detail-page">
    <!-- 司机信息卡片 -->
    <view class="driver-card">
      <view class="driver-info">
        <image class="driver-avatar" :src="orderDetail.customerAvatar" mode="aspectFill"></image>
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
        :disabled="isReturnDisabled"
        shape="circle"
        custom-class="order-state-btn"
        @click="handleBack"
      >
        返回
      </u-button>
      <u-button
        :disabled="isPayDisabled"
        type="primary"
        shape="circle"
        custom-class="take-order-btn"
        :throttle-time="200"
        @click="handleSendOrderBillInfo"
      >
        发送订单
        <text v-if="!isPayDisabled && isCountDownShow">&nbsp;({{ timeStrDownShort }})</text>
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
