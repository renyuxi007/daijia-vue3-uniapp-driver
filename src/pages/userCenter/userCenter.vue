<script setup lang="ts">
  import { reactive, ref, computed } from 'vue'
  import { useDriverStore } from '@/stores'
  import type { DriverView } from '@/types/driver'

  const driverStore = useDriverStore()

  const user = computed<DriverView>(() => {
    return {
      name: driverStore.profile?.nickname || '未登录用户',
      avatar:
        driverStore.profile?.avatarUrl ||
        'https://picsum.photos/50/50?random=1',
      loggedIn: !!driverStore.profile
    }
  })

  const couponCount = ref(2)

  function onAvatarClick() {
    const urls = [user.value.avatar]
    uni.previewImage({
      current: urls[0],
      urls
    })
  }

  function goOrders() {
    // 使用 uniapp 原生跳转，按需替换为实际路由
    uni.navigateTo({ url: '/pages/orderList/orderList' }).catch(() => {})
  }

  function goCoupons() {
    uni.switchTab({ url: '/pages/coupon/coupon' }).catch(() => {})
  }

  function onLogin() {
    if (user.value.loggedIn) {
      driverStore.clearLogin()
      uni.showToast({ title: '已退出', icon: 'none' })
    } else {
      uni.navigateTo({ url: '/pages/login/login' }).catch(() => {})
    }
  }
</script>

<template>
  <view class="page">
    <!-- 1. 头像与用户名 -->
    <view class="profile">
      <view class="avatar-area" @click="onAvatarClick">
        <image :src="user.avatar" mode="aspectFill" class="avatar" />
      </view>
      <view class="info">
        <view class="name">{{ user.name }}</view>
        <view class="sub">点击头像可放大预览</view>
      </view>
    </view>

    <!-- 2. 我的订单 & 优惠券（原生实现，替代 u-cell/u-cell-group） -->
    <view class="list">
      <view class="list-item" @click="goOrders">
        <view class="left">
          <view class="icon iconfont icon-dingdan"></view>
        </view>
        <view class="center">
          <view class="title">我的订单</view>
        </view>
        <view class="right">
          <view class="extra-right">查看全部</view>
          <view class="arrow">›</view>
        </view>
      </view>

      <view class="list-item" @click="goCoupons">
        <view class="left">
          <view class="icon iconfont icon-shezhi"></view>
        </view>
        <view class="center">
          <view class="title">设置</view>
        </view>
        <view class="right">
          <view class="arrow">›</view>
        </view>
      </view>
    </view>

    <!-- 3. 登录按钮（原生实现，保持项目风格可替换为 u-view button） -->
    <view class="action">
      <view class="btn" @click="onLogin">
        {{ user.loggedIn ? '退出登录' : '登录 / 注册' }}
      </view>
    </view>
  </view>
</template>

<style lang="scss">
  @import '@/static/fonts/iconfont.css';

  .page {
    padding: 20rpx;
    min-height: 100vh;
    background-color: #f7f7f7;
  }

  /* 头像行 */
  .profile {
    display: flex;
    align-items: center;
    background: #fff;
    padding: 40rpx 20rpx;
    border-radius: 8px;
    margin-bottom: 20rpx;
  }

  .avatar-area {
    margin-right: 20rpx;
  }

  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    overflow: hidden;
    border: 1px solid rgba(0, 0, 0, 0.06);
  }

  .info .name {
    font-size: 36rpx;
    color: #333;
    font-weight: 600;
  }

  .info .sub {
    font-size: 24rpx;
    color: #888;
    margin-top: 6px;
  }

  /* 列表样式（替代 u-cell） */
  .list {
    margin-top: 20rpx;
    background: transparent;
  }

  .list-item {
    display: flex;
    margin-bottom: 20rpx;
    align-items: center;
    background: #fff;
    padding: 20rpx;
    border-radius: 8px;
    min-height: 112rpx;
  }

  .left {
    width: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 6px;
  }

  .icon {
    font-size: 22px;
    color: #999;
  }

  .center {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .title {
    font-size: 16px;
    color: #333;
  }

  .right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  /* 右侧额外信息样式 */
  .extra-right {
    font-size: 14px;
    color: #999;
    margin-right: 6px;
  }

  .arrow {
    color: #cfcfcf;
    font-size: 20px;
  }

  /* 底部操作按钮（可替换为 u-button） */
  .action {
    margin-top: 18px;
  }

  .btn {
    background: #0163ff;
    color: #fff;
    text-align: center;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 16px;
  }
</style>
