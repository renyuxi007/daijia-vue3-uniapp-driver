<script setup lang="ts">
  import { computed } from 'vue'

  const props = defineProps({
    // 标题
    title: {
      type: String,
      default: ''
    },
    // 背景颜色
    bgColor: {
      type: String,
      default: '#ffffff'
    },
    // 组件高度（不包含状态栏）
    height: {
      type: Number,
      default: 88 // rpx
    },
    // 是否显示返回按钮
    showBack: {
      type: Boolean,
      default: true
    },
    // 返回图标颜色
    backColor: {
      type: String,
      default: '#333'
    },
    // 返回图标大小 (rpx)
    backSize: {
      type: Number,
      default: 36
    }
  })

  // 获取状态栏高度 & 安全区域
  const sysInfo = uni.getSystemInfoSync()
  const statusBarHeight = sysInfo.statusBarHeight || 0

  const navStyle = computed(() => {
    return {
      paddingTop: statusBarHeight + 'px',
      backgroundColor: props.bgColor,
      height: `calc(${statusBarHeight}px + ${props.height}rpx)`
    }
  })

  // 触发返回事件
  const emit = defineEmits(['back'])
  const onBack = () => {
    emit('back')
  }
</script>

<template>
  <!-- 
  使用案例
  <NavBar
  title="上传车辆信息"
  bgColor="#fff"
  :height="88"
  :showBack="true"
  backColor="#000"
  :backSize="40"
  @back="handleBack"
/>
ts
const handleBack = () => {
  console.log("点击返回")
  uni.navigateBack()
} -->
  <view class="nav-bar" :style="navStyle">
    <view class="nav-content">
      <!-- 返回按钮 -->
      <view v-if="showBack" class="back-btn" @tap="onBack">
        <text
          class="iconfont icon-return back-icon"
          :style="{ color: backColor, fontSize: backSize + 'rpx' }"
        ></text>
      </view>

      <!-- 标题 -->
      <view class="title">{{ title }}</view>

      <!-- 右侧插槽 -->
      <view class="right-slot">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
  @import '@/static/fonts/iconfont.css';

  .nav-bar {
    width: 100%;
    display: flex;
    justify-content: center;
    box-sizing: border-box;
  }

  .nav-content {
    width: 100%;
    height: 100%;
    padding: 0 20rpx;
    display: flex;
    align-items: center;
    position: relative;
  }

  .back-btn {
    width: 88rpx;
    height: 100%;
    display: flex;
    align-items: center;
  }

  .back-icon {
    line-height: 1;
  }

  .title {
    flex: 1;
    text-align: center;
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }

  .right-slot {
    min-width: 88rpx;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }
</style>
