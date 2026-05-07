<script setup lang="ts">
import { deleteFileAPI } from '@/api/file'
import { changeOrderStatusAPI, updateOrderCartAPI } from '@/api/order'
import { useUploadFile } from '@/composables/useUploadFile'
import { useDriverStore } from '@/stores'
import { useOrderStore } from '@/stores/modules/order'
import type { UpdateOrderCartForm } from '@/types/order'
import { createUpdateOrderCartForm } from '@/types/runtime/factories'
import { OrderStatus } from '@/types/runtime/order'
import { onUnload } from '@dcloudio/uni-app'
import { ref } from 'vue'

const driverStore = useDriverStore()
const orderStore = useOrderStore()
const { uploadFile } = useUploadFile()
// 获取屏幕安全区
const { safeAreaInsets } = uni.getWindowInfo()
// 限制上传图片最大800kb 500kb -> 512000
const maxSize = ref<string>('819200')
interface UploaderFile {
  url: string
  [key: string]: any
}

// 点击提交按钮触发 state 1:到达乘客起点 2:开始服务
const form = ref<UpdateOrderCartForm>(createUpdateOrderCartForm())
const isSubmit = ref<boolean>(false)
const handleSubmitBtn = async () => {
  isSubmit.value = true
  form.value.driverId = driverStore.profile?.id!
  form.value.orderId = orderStore.currentOrderInfo?.orderId!
  form.value.carType = '小轿车'
  const res = await updateOrderCartAPI(form.value)
  if (res.data) {
    uni.redirectTo({ url: '/pages/createOrder/createOrder' })
  } else {
    uni.showToast({ icon: 'error', title: '提交车辆信息失败' })
  }
}
// 数据与u-upload组件绑定
const carFrontFileList = ref<UploaderFile[]>([])
const carBackFileList = ref<UploaderFile[]>([])

// 📌点击返回按钮触发
const handleBackBtn = async () => {
  reBackStatus()
  uni.redirectTo({ url: '/pages/createOrder/createOrder' })
}
// 📌选择完成回调
const onChooseFrontComplete = async (lists: any) => {
  const idx = lists.length - 1
  const file = lists[idx]
  const r = await uploadFile(file) // 你的 uploadFile 返回 { uploading, error, uploadedUrl }
  if (r.error) {
    uni.showToast({ title: r.error, icon: 'none' })
    return
  }
  form.value.carFrontUrl = r.uploadedUrl || ''
  // 替换组件内部项的 url
  lists[idx].url = r.uploadedUrl
  // 同步外部受控 fileList
  carFrontFileList.value = [...lists]
  // 持久化：把 URL 保存到后端（或本地）以供回显
  // await saveCarInfoAPI({ carFrontUrl: r.uploadedUrl })
}
// 📌选择完成回调
const onChooseBackComplete = async (lists: any) => {
  const idx = lists.length - 1
  const file = lists[idx]
  const r = await uploadFile(file) // 你的 uploadFile 返回 { uploading, error, uploadedUrl }
  if (r.error) {
    uni.showToast({ title: r.error, icon: 'none' })
    return
  }
  form.value.carBackUrl = r.uploadedUrl || ''
  // 替换组件内部项的 url
  lists[idx].url = r.uploadedUrl
  // 同步外部受控 fileList
  carBackFileList.value = [...lists]
  // 持久化：把 URL 保存到后端（或本地）以供回显
  // await saveCarInfoAPI({ carFrontUrl: r.uploadedUrl })
}
// 📌点击返回按钮触发
const reBackStatus = async () => {
  await changeOrderStatusAPI({
    orderId: orderStore.currentOrderInfo?.orderId!,
    orderStatus: OrderStatus[OrderStatus.ACCEPTED],
  })
}

// 离开页面
onUnload(async () => {
  if (!isSubmit.value) {
    carFrontFileList.value.forEach(item => {
      deleteFileAPI(item.url)
    })
    carBackFileList.value.forEach(item => {
      deleteFileAPI(item.url)
    })
  }
})
</script>

<template>
  <u-navbar
    :is-back="true"
    title-size="28"
    title-color="#000000"
    title="上传车辆信息"
    :custom-back="handleBackBtn"
  ></u-navbar>
  <view class="viewport">
    <view class="container">
      <view class="inner">
        <u-form label-width="160">
          <u-form-item label="车前照" :required="true">
            <u-upload
              :file-list="carFrontFileList"
              :auto-upload="false"
              :show-progress="true"
              :max-size="maxSize"
              max-count="1"
              @on-choose-complete="onChooseFrontComplete"
            ></u-upload>
          </u-form-item>
          <u-form-item label="车后照" :required="true">
            <u-upload
              :file-list="carBackFileList"
              :auto-upload="false"
              :show-progress="true"
              :max-size="maxSize"
              max-count="1"
              @on-choose-complete="onChooseBackComplete"
            ></u-upload>
          </u-form-item>
          <u-form-item label="车牌号" :required="true">
            <u-input placeholder="请输入车牌号" v-model="form.carLicense"></u-input>
          </u-form-item>
        </u-form>
      </view>
      <view class="button-group">
        <u-button type="default" custom-class="btn-back" @click="handleBackBtn">返回</u-button>
        <u-button
          type="primary"
          custom-class="btn-submit"
          @click="handleSubmitBtn"
          :throttle-time="500"
        >
          提交
        </u-button>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
@import '@/static/fonts/iconfont.css';
@import '@/pages/uploadCarInfo/styles/uploadCarInfo.scss';
</style>
