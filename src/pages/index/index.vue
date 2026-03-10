<script setup lang="ts">
  import { driverOfflineAPI, driverOnlineAPI } from '@/api/driver'
  import { updateDriverLocationAPI } from '@/api/location'
  import { getAssignedOrderAPI, searchDriverCurrentOrderAPI } from '@/api/order'
  import { useCountDown } from '@/composables/useCountDown'
  import { useCountUp } from '@/composables/useCountUp'
  import { useDriverStore } from '@/stores'
  import { useOrderStore } from '@/stores/modules/order'
  import type { DriverOnlineForm } from '@/types/driver'
  import type { AssignedOrderVo, NewOrderData } from '@/types/order'
  import { onLoad } from '@dcloudio/uni-app'
  import { reactive, ref, watch } from 'vue'

  const driverStore = useDriverStore()
  const orderStore = useOrderStore()
  const { safeAreaInsets } = uni.getSystemInfoSync()
  // 📌一些属性
  const isShowingOrder: Boolean = false

  // 📌正计时
  const { timeStrUp, startCountUp, resetCountUp } = useCountUp(0, false)
  // 📌倒计时
  const {
    timeStrDown,
    pauseCountDown,
    startCountDown,
    resetCountDown,
    setCountDownOnFinish
  } = useCountDown(10)

  // 📌 地图组件相关参数
  const scale = ref(16)
  const location = reactive({
    latitude: 0,
    longitude: 0
  })

  // 📌 获取当前位置
  const getCurrentLocation = () => {
    uni.showLoading({ title: '定位中...' })
    uni.getLocation({
      type: 'gcj02',
      altitude: true, // 获取高度
      success: res => {
        uni.hideLoading()
        location.latitude = res.latitude
        location.longitude = res.longitude
        console.log('定位成功:', res)
      },
      fail: err => {
        uni.hideLoading()
        console.error('定位失败:', err)
        uni.showToast({
          title: '定位失败',
          icon: 'none'
        })
        // 设置默认位置
        location.latitude = 39.90923
        location.longitude = 116.397428
      }
    })
  }
  // 地图区域变化
  const onRegionChange = (e: UniHelper.MapOnRegionchangeEvent) => {
    if (e.type === 'end') {
      console.log('地图区域变化结束', e)
    }
  }
  // 地图点击事件
  const onMapTap = (e: UniHelper.MapOnTapEvent) => {
    console.log('点击地图位置:', e.detail)
  }

  // 📌 腾讯地图路线规划
  const polyline = ref<any[]>([])

  // 📌按钮状态 1：开始接单，-1：取消订单
  const btnStatus = ref(1)
  let uploadTimer: ReturnType<typeof setInterval> | null = null

  // 每5秒上传一次司机的位置信息
  // TODO: 其实还需要进行逆地址解析出cityCode,用来对比司机的城市是否发生变化，此处暂时不做处理
  function startUploadLocation() {
    if (uploadTimer) return
    uploadTimer = setInterval(() => {
      uni.getLocation({
        type: 'gcj02',
        success: res => {
          updateDriverLocationAPI({
            driverId: driverStore.profile?.id!,
            latitude: res.latitude,
            longitude: res.longitude
          })
        }
      })
    }, 5000)
  }
  // 停止实时上传司机位置信息
  function stopUploadLocation() {
    if (uploadTimer) {
      clearInterval(uploadTimer)
    }
    uploadTimer = null
  }
  // 📌开始接单和停止接单按钮
  // 当前派单信息
  const assignedOrder = ref<AssignedOrderVo | null>(null)
  // 监视器，监听系统派送的订单
  watch(assignedOrder, (newVal, oldVal) => {
    if (newVal) {
      handleOrderChange(newVal)
    }
  })
  const handleOrderChange = (order: AssignedOrderVo) => {
    console.log('系统推送订单:', order)
    orderStore.setOrderData(order)
  }
  let orderTimer: ReturnType<typeof setInterval> | null = null
  // 启动定时器
  const startOrderTimer = () => {
    if (orderTimer) return // 防止重复开启

    orderTimer = setInterval(async () => {
      const res = await getAssignedOrderAPI()
      if (res.data) {
        assignedOrder.value = res.data
      }
    }, 5000)
  }

  // 关闭定时器
  const stopOrderTimer = () => {
    if (orderTimer) {
      clearInterval(orderTimer)
      orderTimer = null
    }
  }

  const handleBtnClick = async () => {
    // 检查用户登录状态，没有司机id无法订阅订单
    if (!driverStore.profile?.id) {
      // 显示未登录提示
      uni.showToast({
        title: '用户未登录',
        icon: 'error',
        mask: true,
        duration: 2000 // 显示 2 秒
      })
      // 2 秒后再跳转登录页
      setTimeout(() => {
        uni.switchTab({
          url: '/pages/userCenter/userCenter' // 确认 tabBar 页面路径正确
        })
      }, 2000)
      return
    }
    // 修改按钮状态值，根据值的不同进行正计时或重置正计时
    btnStatus.value = -btnStatus.value
    const driverId = driverStore.profile.id
    // mqtt订阅订单消息
    // const topic = `customer/${driverId}/order`
    if (btnStatus.value === -1) {
      // 开启正计时
      startCountUp()
      // 开始接单逻辑
      try {
        console.log('进入开始接单逻辑~~~')
        // 1.开启司机接单状态
        getCurrentLocation()
        const onlineForm: DriverOnlineForm = {
          driverId,
          lat: location.latitude,
          lng: location.longitude
        }
        await driverOnlineAPI(onlineForm)
        // 2.实时上传司机位置
        startUploadLocation()
        // 3.开始获取订单
        startOrderTimer()
      } catch (err) {
        console.log(err)
        stopUploadLocation()
        stopOrderTimer()
        return
      }
      // 订阅主题
      // subscribeWhenReady(topic)
      // 监听推送消息
      // onWhenReady(topic, (payload, realTopic) => {
      //   console.log('收到订单:', payload)
      //   // TODO: 设置司机时间窗口内只能接5单，多了丢弃 直接弹出1单 剩下的是0，1，2，3四单总共最多5单
      // })
    } else {
      resetCountUp()
      // 停止实时上传司机位置
      stopUploadLocation()
      // 删除该topic下所有handler并取消订阅该topic
      // off(topic)
      stopOrderTimer()
    }
  }
  // 倒计时结束后触发此方法
  const isManualClose = ref<Boolean>(false)
  setCountDownOnFinish(() => {
    if (isManualClose.value) {
      return // 如果是用户主动关闭，不做任何处理
    }
    // 倒计时自动取消
    closeOrderPopup(false)
  })

  // 📌订单弹窗：抢单按钮
  const handleRobOrder = async () => {
    // try {
    //   const orderId = currentOrder.value?.orderId
    //   if (!orderId) throw Error('抢单异常：订单Id不存在')
    //   // 调用后台接口进行抢单，返回布尔类型
    //   const res = await robNewOrderAPI(orderId)
    //   if (res.data) {
    //     orderStore.setOrderData(currentOrder.value!)
    //     orderStore.setCurrentOrderInfo({
    //       orderId: currentOrder.value?.orderId!,
    //       status: 2,
    //       isHasCurrentOrder: true
    //     })
    //     // 1. 停止倒计时（倒计时应该立即停止）
    //     pauseCountDown()
    //     // 2. 清理监听（可选，基于业务）
    //     const driverId = driverStore.profile?.id
    //     const topic = `customer/${driverId}/order`
    //     off(topic)
    //     // 3. 清除订单队列（非常关键）
    //     // orderQueue.value = []
    //     // 4. 关闭订单弹窗（必须在跳转前）
    //     // isShowingOrder.value = false
    //     // 5. 最后再跳转（跳转放最后是必须的）
    //     uni.navigateTo({ url: '/pages/createOrder/createOrder' })
    //   } else {
    //     closeOrderPopup(true)
    //   }
    // } catch (err) {
    //   console.log(err)
    //   closeOrderPopup(true)
    // }
  }
  // 📌订单弹窗：取消按钮
  const handleCancelRobOrder = () => {
    closeOrderPopup(true)
  }

  onLoad(async () => {
    getCurrentLocation()
    const dco = await searchDriverCurrentOrderAPI()
    if (dco.data.isHasCurrentOrder) {
      orderStore.setCurrentOrderInfo(dco.data)
      // 最后再跳转（跳转放最后是必须的）
      if ([2, 4, 5].includes(orderStore.currentOrderInfo?.status as number)) {
        uni.navigateTo({ url: '/pages/createOrder/createOrder' })
      } else if (orderStore.currentOrderInfo?.status === 3) {
        uni.navigateTo({ url: '/pages/uploadCarInfo/uploadCarInfo' })
      }
    }
  })
</script>

<template>
  <view class="viewport">
    <map
      class="map"
      :latitude="location.latitude"
      :longitude="location.longitude"
      :scale="scale"
      show-location
      @regionchange="onRegionChange"
      @tap="onMapTap"
    ></map>
    <!-- 开始接单 -->
    <view class="start-take-order">
      <view v-show="btnStatus === -1">
        <view class="title">正在接单中...</view>
        <view class="count-up">{{ timeStrUp }}</view>
      </view>
      <u-button
        size="default"
        type="primary"
        @click="handleBtnClick"
        :throttle-time="500"
      >
        {{ btnStatus === 1 ? '开始接单' : '取消接单' }}
      </u-button>
    </view>
    <!-- 订单弹窗，用于司机抢单 -->
    <transition name="order-slide">
      <view
        class="rob-order"
        v-if="isShowingOrder"
        :style="{ marginTop: safeAreaInsets?.top + 'px' }"
      >
        <view class="start">
          <text class="key">出发地：</text>
          <text class="address">{{ assignedOrder?.startLocation }}</text>
        </view>
        <view class="end">
          <text class="key">目的地：</text>
          <text class="address">{{ assignedOrder?.endLocation }}</text>
        </view>

        <view class="order-info">
          <view class="table-row">
            <text class="key">预估里程</text>
            <text class="value">{{ assignedOrder?.expectDistance }}KM</text>
          </view>
          <view class="table-row">
            <text class="key">距离客人距离</text>
            <text class="value">{{ assignedOrder?.distance }}KM</text>
          </view>
          <view class="table-row">
            <text class="key">预估费用</text>
            <text class="value">{{ assignedOrder?.expectAmount }}元</text>
          </view>
        </view>

        <view class="count-down">{{ timeStrDown }}</view>

        <view class="button-group">
          <u-button
            type="default"
            custom-class="btn-cancel"
            @click="handleCancelRobOrder"
          >
            取消
          </u-button>
          <u-button
            type="primary"
            :throttle-time="500"
            custom-class="btn-rob"
            @click="handleRobOrder"
          >
            抢单
          </u-button>
        </view>
      </view>
    </transition>
  </view>
</template>

<style lang="scss">
  @import '@/static/fonts/iconfont.css';
  @import '@/pages/index/styles/index.scss';
</style>
