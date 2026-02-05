// example/mqttExample.ts
import {
  startMqtt,
  stopMqtt,
  subscribe,
  subscribeWhenReady,
  publish,
  publishWhenReady,
  on,
  onWhenReady,
  off,
  isConnected
} from '@/composables/useMqtt'

// ===============================
// 配置 MQTT 服务器
// ===============================
const mqttConfig = {
  url: 'wss://broker.emqx.io:8084/mqtt', // 支持 WebSocket
  clientId: `vue-client-${Date.now()}`,
  username: 'user',
  password: 'pass',
  qos: 1 as 0 | 1 | 2, // ✅ 类型断言
  keepalive: 30 // 心跳秒数
}

// ===============================
// 启动 MQTT 连接（并发安全）
// ===============================
async function initMqtt() {
  try {
    await startMqtt(mqttConfig)
    console.log('MQTT 已连接:', isConnected.value)
  } catch (err) {
    console.error('MQTT 连接失败', err)
  }
}

// ===============================
// 订阅示例
// ===============================
function setupSubscriptions() {
  // 不等待连接直接订阅（离线队列会自动处理）
  subscribe('home/temperature')

  // 等待连接后订阅
  subscribeWhenReady(['home/humidity', 'home/door']).then(() => {
    console.log('已订阅 humidity 和 door 主题')
  })

  // 事件监听
  on('home/temperature', (payload, topic) => {
    console.log(`[温度主题] ${topic}:`, payload)
  })

  // 等待连接后注册监听
  onWhenReady('home/humidity', (payload, topic) => {
    console.log(`[湿度主题] ${topic}:`, payload)
  })
}

// ===============================
// 发布示例
// ===============================
function publishData() {
  // 不等待连接发布
  publish('home/temperature', { value: 23.5, unit: '℃' })

  // 等待连接后发布
  publishWhenReady('home/humidity', { value: 60, unit: '%' })
}

// ===============================
// 取消订阅 / 移除监听示例
// ===============================
function cleanup() {
  // 移除单个事件监听
  off('home/temperature', (p, m) => {}) // true 表示同时取消 broker 订阅

  // 彻底断开 MQTT
  stopMqtt().then(() => console.log('MQTT 已断开'))
}

// ===============================
// 测试流程
// ===============================
async function testMqttFlow() {
  await initMqtt()
  setupSubscriptions()
  publishData()

  // 5 秒后移除监听
  setTimeout(() => {
    cleanup()
  }, 5000)
}

// 启动示例
testMqttFlow()
