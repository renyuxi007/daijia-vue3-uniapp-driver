<script lang="ts" setup>
  import { ref } from 'vue'
  // 限制上传图片最大800kb 500kb -> 512000
  const maxSize = ref<string>('819200')
  // 📌点击返回按钮触发
  const handleBackBtn = async () => {
    // 获取页面栈
    const pages = getCurrentPages()
    if (pages.length > 1) {
      // 有上一页
      uni.navigateBack()
    } else {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }
  // 📌点击提交按钮触发
  const handleSubmitBtn = async () => {}
</script>

<template>
  <view class="viewport">
    <!-- 上传证件，填写基本信息 -->
    <view class="container">
      <view class="inner">
        <u-form label-width="160">
          <u-form-item label="身份证正面" :required="true">
            <u-upload
              :auto-upload="true"
              :show-progress="true"
              :max-size="maxSize"
              max-count="1"
            ></u-upload>
          </u-form-item>
          <u-form-item label="身份证反面" :required="true">
            <u-upload
              :auto-upload="true"
              :show-progress="true"
              :max-size="maxSize"
              max-count="1"
            ></u-upload>
          </u-form-item>
          <u-form-item label="驾驶证正面" :required="true">
            <u-upload
              :auto-upload="true"
              max-count="1"
              :show-progress="true"
              :max-size="maxSize"
            ></u-upload>
          </u-form-item>
          <u-form-item label="手持身份证" :required="true">
            <u-upload
              :auto-upload="true"
              max-count="1"
              :show-progress="true"
              :max-size="maxSize"
            ></u-upload>
          </u-form-item>
          <u-form-item label="手持驾驶证" :required="true">
            <u-upload
              :auto-upload="true"
              max-count="1"
              :show-progress="true"
              :max-size="maxSize"
            ></u-upload>
          </u-form-item>
          <u-form-item label="手机号">
            <u-input placeholder="请输入手机号"></u-input>
          </u-form-item>
          <u-form-item label="紧急联系人">
            <u-input placeholder="请输入紧急联系人"></u-input>
          </u-form-item>
        </u-form>
      </view>
    </view>
    <!-- 识别的身份证信息 -->
    <view class="id-card-info" v-if="false">
      <view class="title">身份信息</view>
      <view class="item">
        <text class="key">真实姓名</text>
        <text class="value">任玉玺</text>
      </view>
      <view class="item">
        <text class="key">性别</text>
        <text class="value">男</text>
      </view>
      <view class="item">
        <text class="key">身份证号</text>
        <text class="value">130322199509221813</text>
      </view>
      <view class="item">
        <text class="key">身份证地址</text>
        <text class="value">河北省秦皇岛市昌黎县泥井镇牛心庄村107号</text>
      </view>
      <view class="item">
        <text class="key">身份证过期时间</text>
        <text class="value">2044-12-23 00:00:00</text>
      </view>
    </view>
    <!-- 识别的驾驶证信息 -->
    <view class="driver-license-info" v-if="false">
      <view class="title">驾驶证信息</view>
      <view class="item">
        <text class="key">准驾车型</text>
        <text class="value">C1</text>
      </view>
      <view class="item">
        <text class="key">驾驶证证件号</text>
        <text class="value">130322199509221813</text>
      </view>
      <view class="item">
        <text class="key">驾驶证有效期</text>
        <text class="value">2025-01-18 00:00:00</text>
      </view>
      <view class="item">
        <text class="key">驾驶证初次领取日期</text>
        <text class="value">2015-01-18 00:00:00</text>
      </view>
    </view>
    <!-- 按钮 -->
    <view class="btn-group">
      <u-button custom-class="btn-back" type="default" @click="handleBackBtn">
        返回
      </u-button>
      <u-button custom-class="btn-submit" type="primary" :throttle-time="500">
        提交
      </u-button>
    </view>
  </view>
</template>

<style scoped lang="scss">
  @import '@/pages/idVerify/styles/idVerify.scss';
</style>
