<script setup lang="ts">
  import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
  import { startMqtt, isConnected } from './composables/useMqtt'
  import { brokers } from './config/mqtt.config'

  onLaunch(async () => {
    // console.log('App Launch')
    // // 程序启动时Mqtt自动连接
    // try {
    //   await startMqtt(brokers.dev)
    //   console.log('MQTT 已连接:', isConnected.value)
    // } catch (err) {
    //   console.error('MQTT 连接失败', err)
    // }
  })
  onShow(() => {
    console.log('App Show')
  })
  onHide(() => {
    console.log('App Hide')
  })
</script>
<style lang="scss">
  @import 'uview-pro/index.scss';
</style>
