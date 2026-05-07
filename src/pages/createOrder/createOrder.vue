<script setup lang="ts">
import {
  driverArriveStartLocationAPI,
  endDriveAPI,
  getPickupInfoAPI,
  startDriveAPI,
} from '@/api/order'
import { useDriverLinePlan } from '@/composables/useDriveLinePlain'
import { useOrderCom } from '@/composables/useOrderCom'
import { useDriverStore } from '@/stores'
import { useOrderStore } from '@/stores/modules/order'
import type { GetPickupInfoForm, OrderFeeForm, PickupInfoVo } from '@/types/order'
import { OrderStatus } from '@/types/runtime/order'
import { decodePolyline } from '@/utils/map'
import { onShow } from '@dcloudio/uni-app'
import type { MapMarker, MapPolyline } from '@uni-helper/uni-app-types'
import { reactive, ref } from 'vue'

const { ensureCurrentOrder, refreshOrderStatus } = useOrderCom()
const orderStore = useOrderStore()
const driverStore = useDriverStore()
// 选择代驾的起始地址和目的地址
const { getRouteBounds, estimateScale } = useDriverLinePlan()
// 地图polylines 路线
const polylines = ref<MapPolyline[]>([])
// 地图markers 位置点
const markers = ref<MapMarker[]>([])
// 地图缩放比例
const scale = ref(16)
// 地图当前位置
const location = reactive({
  latitude: 0,
  longitude: 0,
})
// 是否开启弹窗
const isShowPopup = ref<boolean>(false)
// 订单费用表单
const orderFeeForm = ref<OrderFeeForm>({
  orderId: '',
  driverId: 0,
})
// 接乘客相关位置和路线信息
const pickupInfo = ref<PickupInfoVo | null>(null)

// 📌 获取当前位置
function getCurrentLocation(): Promise<void> {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      altitude: true,
      success(res) {
        location.latitude = res.latitude
        location.longitude = res.longitude
        console.log('定位成功:', res)
        resolve()
      },
      fail(err) {
        console.error('定位失败:', err)
        location.latitude = 39.90923
        location.longitude = 116.397428
        reject(err)
      },
    })
  })
}
// 📌 地图区域变化
const onRegionChange = (e: UniHelper.MapOnRegionchangeEvent) => {
  if (e.type === 'end') {
    console.log('地图区域变化结束', e)
  }
}
// 📌 地图点击事件
const onMapTap = (e: UniHelper.MapOnTapEvent) => {
  console.log('点击地图位置:', e.detail)
}
// 📌 到达乘客起点
const handleArrivedStartPoint = async () => {
  const res = await driverArriveStartLocationAPI(orderStore.currentOrderInfo?.orderId!)
  if (res.data) {
    uni.navigateTo({ url: '/pages/uploadCarInfo/uploadCarInfo' })
  } else {
    uni.showToast({ icon: 'error', title: '司机到达乘客点上传失败' })
  }
}
// 📌开始服务
const handleStartService = async () => {
  const startDriveForm = {
    orderId: orderStore.currentOrderInfo?.orderId || '',
    driverId: driverStore.profile?.id || 0,
  }
  const res = await startDriveAPI(startDriveForm)
  console.log('开始服务：', res)
  if (res.data) {
    await refreshOrderStatus()
    await updateMapByStatus()
  }
}
// 📌 到达乘客终点
const handleArriveEndPoint = () => {
  orderFeeForm.value.otherFee = 0
  orderFeeForm.value.parkingFee = 0
  orderFeeForm.value.tollFee = 0
  isShowPopup.value = true
}
// 📌 结束服务
const handleBtnComplete = async () => {
  isShowPopup.value = false
  orderFeeForm.value.driverId = driverStore.profile?.id!
  orderFeeForm.value.orderId = orderStore.currentOrderInfo?.orderId!
  try {
    const res = await endDriveAPI(orderFeeForm.value)
    // 处理成功逻辑
    if (res.data) {
      uni.navigateTo({ url: `/pages/orderDetail/orderDetail?id=${orderStore.orderData?.orderId}` })
    }
  } catch (error: any) {
    console.error('结束代驾失败：', error)
  }
}
// 📌 获取 pickupInfo startOrEnd: 1为司机到乘客起点 2为司机到乘客终点
async function loadPickupInfo(startOrEnd: number = 1) {
  const orderId = orderStore.currentOrderInfo?.orderId
  if (!orderId) return
  const orderAcceptForm: GetPickupInfoForm = {
    orderId: orderId,
    driverLongitude: 0,
    driverLatitude: 0,
    customerStartOrEnd: startOrEnd,
  }
  if (startOrEnd === 1) {
    orderAcceptForm.driverLongitude = location.longitude
    orderAcceptForm.driverLatitude = location.latitude
  } else if (startOrEnd === 2) {
    orderAcceptForm.driverLongitude = orderStore.orderData!.startPointLongitude
    orderAcceptForm.driverLatitude = orderStore.orderData!.startPointLatitude
  }
  const pi = await getPickupInfoAPI(orderAcceptForm)
  if (pi.data) pickupInfo.value = pi.data
}
// 📌 渲染司机到乘客起点或终点的路线: 1为司机到乘客起点 2为司机到乘客终点
function renderToPickup(startOrEnd: number = 1) {
  const poly = decodePolyline(pickupInfo.value!.drivingLineVo.polyline)
  const bounds = getRouteBounds(poly)
  scale.value = estimateScale(bounds)
  // 聚焦范围中心
  location.latitude = (bounds.minLat + bounds.maxLat) / 2
  location.longitude = (bounds.minLng + bounds.maxLng) / 2
  polylines.value = [
    {
      points: poly,
      color: '#4285F4',
      width: 8,
      arrowLine: true,
    },
  ]
  if (startOrEnd == 1) {
    markers.value = [
      {
        id: 2,
        latitude: pickupInfo.value!.customerStartLat,
        longitude: pickupInfo.value!.customerStartLng,
        iconPath: '/static/images/end.png',
        width: 32,
        height: 32,
        anchor: { x: 0.5, y: 1 },
      },
    ]
  } else if (startOrEnd == 2) {
    markers.value = [
      {
        id: 3,
        latitude: pickupInfo.value!.customerStartLat,
        longitude: pickupInfo.value!.customerStartLng,
        iconPath: '/static/images/start.png',
        width: 32,
        height: 32,
        anchor: { x: 0.5, y: 1 },
      },
      {
        id: 4,
        latitude: pickupInfo.value!.customerEndLat,
        longitude: pickupInfo.value!.customerEndLng,
        iconPath: '/static/images/end.png',
        width: 32,
        height: 32,
        anchor: { x: 0.5, y: 1 },
      },
    ]
  }
}
// 📌 渲染司机到达乘客起点的marker
function renderPickedUp() {
  markers.value = [
    {
      id: 1,
      latitude: location.latitude,
      longitude: location.longitude,
      iconPath: '/static/images/wdwz.png',
      width: 60,
      height: 60,
      anchor: { x: 0.5, y: 1 },
      callout: {
        content: '已经到达乘客起点，等待乘客上车',
        color: '#ffffff',
        bgColor: '#007aff',
        fontSize: 14,
        borderRadius: 8,
        padding: 8,
        display: 'ALWAYS',
        textAlign: 'center',
        borderWidth: 0,
        borderColor: '',
      },
    },
  ]
}
// 📌 根据状态渲染地图
async function updateMapByStatus() {
  const status = orderStore.currentOrderInfo?.status
  markers.value = []
  polylines.value = []
  // 状态 2：司机前往乘客起点
  if (status === OrderStatus.ACCEPTED) {
    await loadPickupInfo()
    // 渲染路径
    renderToPickup()
  }
  // 状态 4：司机到达乘客起点，等待乘客上车
  if (status === OrderStatus.UPDATE_CART_INFO) {
    await loadPickupInfo(2)
    // 渲染司机到达乘客起点的marker
    renderPickedUp()
  }
  // 状态 5：前往目的地
  if (status === OrderStatus.START_SERVICE) {
    await loadPickupInfo(2)
    // 渲染路径
    renderToPickup(2)
  }
}

onShow(async () => {
  // 刷新订单状态
  await refreshOrderStatus()
  await getCurrentLocation()
  // 判断是否是直接跳转过来的，如果是抢单跳转进来需要执行这个
  await ensureCurrentOrder()
  await updateMapByStatus()
})
</script>

<template>
  <view class="viewport">
    <!-- 自定义导航栏 -->
    <!--<view class="top-bar" :style="{ paddingTop: safeAreaInsets?.top + 'px' }">
      <view class="title">
        <text class="iconfont icon-return" @click="handleBarReturn"></text>
        确认下单
      </view>
    </view> -->
    <map
      class="map"
      :latitude="location.latitude"
      :longitude="location.longitude"
      :scale="scale"
      :polyline="polylines"
      :markers="markers"
      :show-location="true"
      @regionchange="onRegionChange"
      @tap="onMapTap"
    ></map>
    <view class="arrived">
      <view class="row-1">
        <view class="distance">
          <text class="iconfont icon-kaishi"></text>
          <text class="key">距离：</text>
          <text class="value">{{ pickupInfo?.drivingLineVo.distance }} 公里</text>
        </view>
        <view class="time">
          <text class="key">时间：</text>
          <text class="value">{{ pickupInfo?.drivingLineVo.duration }} 分钟</text>
        </view>
      </view>
      <view class="row-2">
        <view class="end">
          <text class="iconfont icon-kaishi"></text>
          <text class="address">
            {{
              pickupInfo?.startOrEnd === 1
                ? pickupInfo.customerStartAddress
                : pickupInfo?.customerEndAddress
            }}
          </text>
        </view>
        <view class="icon-group">
          <navigator class="iconfont icon-base-place"></navigator>
          <navigator class="iconfont icon-dianhua"></navigator>
        </view>
      </view>
      <u-button
        v-if="OrderStatus.ACCEPTED === orderStore.currentOrderInfo?.status"
        type="primary"
        @click="handleArrivedStartPoint"
      >
        到达乘客起点
      </u-button>
      <u-button
        v-if="OrderStatus.UPDATE_CART_INFO === orderStore.currentOrderInfo?.status"
        type="primary"
        @click="handleStartService"
      >
        开始服务
      </u-button>
      <u-button
        v-if="OrderStatus.START_SERVICE === orderStore.currentOrderInfo?.status"
        type="primary"
        :throttle-time="500"
        @click="handleArriveEndPoint"
      >
        到达乘客终点
      </u-button>
    </view>
  </view>
  <!-- 额外费用 -->
  <u-popup
    v-model="isShowPopup"
    mode="center"
    :closeable="true"
    width="86%"
    border-radius="8"
    :mask-close-able="true"
    @close="isShowPopup = false"
    z-index="15"
  >
    <view class="popup-content">
      <view class="title">额外费用</view>
      <view class="container">
        <view class="inner">
          <u-form ref="uFormRef" custom-class="p-from" label-width="120">
            <u-form-item label="路桥费">
              <u-input
                placeholder="0"
                type="digit"
                custom-class="tolls"
                v-model="orderFeeForm.tollFee"
              ></u-input>
            </u-form-item>
            <u-form-item label="停车费">
              <u-input
                placeholder="0"
                type="digit"
                custom-class="park-fee"
                v-model="orderFeeForm.parkingFee"
              />
            </u-form-item>
            <u-form-item label="其他费用">
              <u-input
                placeholder="0"
                type="digit"
                custom-class="other-fee"
                v-model="orderFeeForm.otherFee"
              />
            </u-form-item>
          </u-form>
        </view>
      </view>
      <view class="btn-group">
        <u-button type="default" custom-class="btn-back" @click="isShowPopup = false">
          关闭
        </u-button>
        <u-button type="primary" custom-class="btn-complete" @click="handleBtnComplete">
          完成
        </u-button>
      </view>
    </view>
  </u-popup>
</template>

<style scoped lang="scss">
@import '@/static/fonts/iconfont.css';
@import '@/pages/createOrder/styles/createOrder.scss';
</style>
