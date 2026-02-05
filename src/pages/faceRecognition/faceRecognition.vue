<script setup lang="ts"></script>

<template>
  <view class="viewport">
    <view class="face-recognition">
      <view class="iconfont icon-xiaolian"></view>
      <u-button type="primary" :plain="true" custom-class="btn-recogn">
        点击进行人脸识别
      </u-button>
    </view>
  </view>
</template>

<style lang="scss">
  @import '@/static/fonts/iconfont.css';
  .viewport {
    width: 100%;
    height: 100vh;
    background-color: #f7f7f7;
    padding: 20rpx;
    border-radius: 16rpx;

    .face-recognition {
      width: 100%;
      background-color: #fff;
      padding: 20rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      :deep(.btn-recogn) {
        width: 100%;
      }
      .icon-xiaolian {
        font-size: 400rpx;
        font-weight: normal;
      }
    }
  }
</style>
