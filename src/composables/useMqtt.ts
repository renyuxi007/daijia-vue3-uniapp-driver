// composables/useMqtt.ts
import { ref, readonly } from 'vue'
import MqttClient from '@/utils/mqtt'
import type { MqttConfig } from '@/types/mqtt'

// 问题说明：为什么监听的时候第一个参数是topic，handler中第二个参数也是topic？
//   答：第一个 topic 是你 订阅的 topic/filter，可能包含通配符（如 orders/+/status）
// handler 的第二个参数 topic 是 实际收到消息的 topic，是 broker 发过来的真实 topic（如 orders/123/status）。

/** ================================
 *   全局单例（模块级）
 *  ================================ */
let client: MqttClient | null = null
let startPromise: Promise<void> | null = null

// 对外暴露的连接状态
const _isConnected = ref(false)
export const isConnected = readonly(_isConnected)

/**
 * 懒初始化，确保 client 永不为 null（修复所有 TS 报错点）
 */
function ensureClient(cfg?: Partial<MqttConfig>): MqttClient {
  if (!client) {
    client = new MqttClient({
      url: cfg?.url,
      clientId: cfg?.clientId,
      username: cfg?.username,
      password: cfg?.password,
      qos: cfg?.qos,
      keepalive: cfg?.keepalive
    })
  }
  return client
}

/** ================================
 *   start() - 主连接（并发安全）
 *  ================================ */
export function startMqtt(cfg?: Partial<MqttConfig>): Promise<void> {
  if (startPromise) return startPromise

  const c = ensureClient(cfg)

  startPromise = c
    .connect()
    .then(() => {
      _isConnected.value = true
    })
    .catch(err => {
      _isConnected.value = false
      startPromise = null // allow retry
      return Promise.reject(err)
    })

  return startPromise
}

/** ================================
 *   stop() - 手动断开（可选）
 *  ================================ */
export async function stopMqtt(): Promise<void> {
  if (!client) return
  try {
    // 你的 mqtt.ts 中没有 disconnect()，所以调用底层 API
    // 若未来你想加 disconnect()，也能兼容
    client['client']?.end?.(true)
  } catch {}

  client = null
  startPromise = null
  _isConnected.value = false
}

/** ================================
 * subscribe() - 不等待连接
 * ================================ */
export function subscribe(topics: string | string[]): void {
  const c = ensureClient()
  const arr = Array.isArray(topics) ? topics : [topics]
  c.subscribe(arr)
}

/** 强保证版：等待连接后订阅 */
export async function subscribeWhenReady(
  topics: string | string[]
): Promise<void> {
  await startMqtt()
  subscribe(topics)
}

/** ================================
 * publish()
 * ================================ */
export function publish(topic: string, payload: any): void {
  const c = ensureClient()
  c.publish(topic, payload)
}

export async function publishWhenReady(
  topic: string,
  payload: any
): Promise<void> {
  await startMqtt()
  publish(topic, payload)
}

/** ================================
 * on/off（不等待连接，因为你封装已自动 subscribe）
 * ================================ */
export function on(
  topic: string,
  handler: (payload: any, topic: string) => void
): void {
  const c = ensureClient()
  c.on(topic, handler)
}

export async function onWhenReady(
  topic: string,
  handler: (payload: any, topic: string) => void
): Promise<void> {
  await startMqtt()
  on(topic, handler)
}

/**
 * 如果不添加handler，移除主题下的所有handler并取消订阅
 * @param topic 主题过滤器
 * @param handler 处理器
 */
export function off(
  topic: string,
  handler?: (payload: any, topic: string) => void
): void {
  const c = ensureClient()
  if (handler) {
    c.off(topic, handler)
  } else {
    // 可选：若要彻底取消订阅，可调用 MqttClient 自己的 subs 清理 + unsubscribe
    // 你的 MqttClient 目前没有 unsubscribe，所以只移除 handler
    // 移除所有 handler
    c.off(topic)
    // 真正取消订阅
    c.unsubscribe(topic) // 这里 MqttClient 需要实现 unsubscribe 方法
  }
}
