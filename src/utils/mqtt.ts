// utils/mqtt.ts
// 在小程序/浏览器环境中建议使用 mqtt/dist/mqtt.js
// @ts-ignore
import mqtt from 'mqtt/dist/mqtt.js'
import type {
  MqttClient as IMqttClient,
  IClientPublishOptions,
  IClientSubscribeOptions
} from 'mqtt'
import type { MqttConfig } from '@/types/mqtt'

/**
 * QoS（服务质量）严格类型
 * 0 - 最多一次（不确认）
 * 1 - 至少一次（确认，可能重复）
 * 2 - 只有一次（最严格）
 */
export type QoS = 0 | 1 | 2

/**
 * 消息处理函数签名
 * payload: 经过解析的消息，可能是对象或字符串
 * topic: 接收到的主题
 */
type Handler = (payload: unknown, topic: string) => void

/** 本地持久化订阅的 storage key */
const STORAGE_KEY = 'MQTT_PERSIST_SUBS_V2'

/**
 * 对外可传入的配置项
 * 这些字段与 MqttConfig 兼容，并添加一些前端常用控制项
 */
export interface MqttClientOptions extends Partial<MqttConfig> {
  url?: string
  clientId?: string
  clean?: boolean
  reconnectPeriod?: number
  maxQueue?: number
  qos?: QoS
  debug?: boolean
  connectTimeout?: number
  keepalive?: number
}

/**
 * Production-grade MQTT 客户端封装
 *
 * 特性：
 * - 使用 mqtt.js 的内置自动重连（reconnectPeriod）
 * - 本地持久化订阅（localStorage），页面刷新后恢复
 * - 离线 publish 队列（有上限）避免内存爆炸
 * - 订阅去重（subs 为逻辑订阅，brokerSubs 为已通知 broker 的订阅）
 * - 支持通配符处理（+ 与 #）的消息路由
 * - 并发 connect 去重（pendingConnect）
 * - 提供 connect/disconnect 钩子
 * - debug 开关打印日志
 */
export class MqttClient {
  // 底层 mqtt.js 客户端实例（可能为 null）
  private client: IMqttClient | null = null

  // 合并后的最终配置（所有字段都有默认值）
  private config: Required<MqttClientOptions>

  // 连接状态标志
  private isConnected = false

  // handlers: topicFilter -> set of handlers （支持同一个 filter 多个 handler）
  private handlers = new Map<string, Set<Handler>>()

  // subs: 本地意向订阅集合（会持久化）
  private subs = new Set<string>()

  // brokerSubs: 已经发送给 broker 的订阅（避免重复向 broker 发送同一订阅）
  private brokerSubs = new Set<string>()

  // 离线发布队列，结构为 [{topic, payload}, ...]
  private offlineQueue: { topic: string; payload: unknown }[] = []

  // connect() 进行中时的 Promise，用于并发去重
  private pendingConnect: Promise<void> | null = null

  // 连接 / 断开 钩子集合
  private connectHooks = new Set<() => void>()
  private disconnectHooks = new Set<() => void>()

  /**
   * 构造函数
   * - 合并默认值
   * - 恢复之前本地持久化的订阅
   */
  constructor(opts: MqttClientOptions) {
    const defaultOpts: Required<MqttClientOptions> = {
      url: opts.url ?? '',
      clientId: opts.clientId ?? `client-${Date.now()}`,
      username: opts.username ?? '',
      password: opts.password ?? '',
      connectTimeout: opts.connectTimeout ?? 6000,
      keepalive: opts.keepalive ?? 30,
      // 前端/浏览器环境通常使用 clean=true，避免 broker 保留大量 session
      clean: opts.clean ?? true,
      // mqtt.js 内置重连间隔（ms）
      reconnectPeriod: opts.reconnectPeriod ?? 2000,
      // 离线队列最大长度
      maxQueue: opts.maxQueue ?? 200,
      // qos 规范化为 0|1|2
      qos: normalizeQoS(opts.qos),
      // debug 开关，默认 false
      debug: opts.debug ?? false,
      protocolVersion: opts.protocolVersion ?? 4,
      will: opts.will ?? { topic: '', payload: '', qos: 1, retain: false },
      wsOptions: opts.wsOptions ?? {},
      protocol: opts.protocol ?? 'wx',
      createSocket: opts.createSocket ?? (() => null),
      properties: opts.properties ?? {}
    }

    this.config = defaultOpts

    // 启动时尝试恢复本地持久化的订阅
    this.restoreSubscriptions()
  }

  /* ===================== 公共 API ===================== */

  /**
   * connect()
   * - 建立连接并返回 Promise
   * - 内部保证并发多次调用只执行一次连接（pendingConnect 去重）
   * - 连接超时处理（connectTimeout）
   * - 连接成功后恢复订阅并 flush 离线队列
   */
  public connect(): Promise<void> {
    // 若已有进行中的连接，则复用该 Promise，避免并发创建多个连接（可能导致 broker 踢出）
    if (this.pendingConnect) return this.pendingConnect

    this.pendingConnect = new Promise<void>((resolve, reject) => {
      if (!this.config.url) {
        const err = new Error('mqtt url not set')
        this.pendingConnect = null
        reject(err)
        return
      }

      let settled = false

      // 连接超时保护
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true
          this.log('[MQTT] connect timeout')
          this.pendingConnect = null
          reject(new Error('mqtt connect timeout'))
        }
      }, this.config.connectTimeout)

      // 创建底层 mqtt 客户端，允许 mqtt.js 自动重连（reconnectPeriod）
      // 使用 resubscribe: false，让我们手动恢复订阅（更可控）
      this.client = mqtt.connect(this.config.url, {
        clientId: this.config.clientId,
        username: this.config.username,
        password: this.config.password,
        clean: this.config.clean,
        keepalive: this.config.keepalive,
        reconnectPeriod: this.config.reconnectPeriod,
        resubscribe: false
      }) as IMqttClient

      // 仅第一次 connect 成功触发 Promise 的 resolve（后续自动重连只改变状态）
      this.client.once('connect', () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        this.isConnected = true

        // 恢复订阅并发送离线队列
        this.flushPending()

        // 执行注册的 connect 钩子（通知上层）
        this.invokeConnectHooks()

        this.log('[MQTT] connected')
        this.pendingConnect = null
        resolve()
      })

      // 无论是首次连接还是自动重连，底层的 'connect' 都会被触发，维护 isConnected 状态
      this.client.on('connect', () => {
        this.isConnected = true
        this.log('[MQTT] on connect')
      })

      // 消息到达时，尝试 JSON 解析，失败则作为字符串
      this.client.on('message', (topic: string, msg: Buffer | string) => {
        let payload: unknown = null
        try {
          const str = typeof msg === 'string' ? msg : msg.toString()
          payload = JSON.parse(str)
        } catch {
          payload = typeof msg === 'string' ? msg : msg.toString()
        }
        // 路由到注册的 handlers（支持通配符）
        this.routeMessage(topic, payload)
      })

      // 连接关闭（不是主动 disconnect）时触发
      this.client.on('close', () => {
        if (!this.isConnected) return
        this.isConnected = false
        this.invokeDisconnectHooks()
        this.log('[MQTT] close')
      })

      // 当客户端进入 offline 状态（无法与 broker 通信）时触发
      this.client.on('offline', () => {
        this.isConnected = false
        this.log('[MQTT] offline')
      })

      // 错误事件，仅记录日志（connect 的成功/失败由 connect()/timeout 控制）
      this.client.on('error', (err: Error) => {
        this.log('[MQTT] error', err)
      })
    })

    return this.pendingConnect
  }

  /**
   * disconnect()
   * - 主动断开并销毁底层 client
   * - 可选择清空 handlers / 持久化订阅
   */
  public async disconnect({
    clearHandlers = false,
    clearSubs = false
  } = {}): Promise<void> {
    if (clearHandlers) this.handlers.clear()
    if (clearSubs) {
      this.subs.clear()
      this.brokerSubs.clear()
      this.persistSubscriptions()
    }

    if (!this.client) {
      this.isConnected = false
      this.pendingConnect = null
      return
    }

    // mqtt.js 的 end() 回调封装为 Promise
    await new Promise<void>(resolve => {
      try {
        this.client!.end(true, {}, () => {
          this.client = null
          this.isConnected = false
          this.pendingConnect = null
          resolve()
        })
      } catch {
        this.client = null
        this.isConnected = false
        this.pendingConnect = null
        resolve()
      }
    })
  }

  /**
   * subscribe()
   * - 记录到本地 subs（持久化），在线时发送请求到 broker
   * - 去重：不会重复向 broker 发送已知订阅
   * - 支持传入单个 topic 或数组
   */
  public subscribe(topics: string | string[]): void {
    const list = Array.isArray(topics) ? topics : [topics]

    // 本地 newLocal 表示是新加入的逻辑订阅，需要持久化
    const newLocal = list.filter(t => !this.subs.has(t))
    if (newLocal.length === 0) {
      this.log('[MQTT] subscribe: nothing new', list)
    } else {
      newLocal.forEach(t => this.subs.add(t))
      this.persistSubscriptions()
    }

    // 如果还未连接，先记录后返回（connect 后会恢复）
    if (!this.isConnected || !this.client) return

    // 计算需要真正发送给 broker 的 topic（去掉已经 broker 已知的）
    const toSend = list.filter(t => !this.brokerSubs.has(t))
    if (toSend.length === 0) return

    const opts: IClientSubscribeOptions = { qos: this.config.qos }
    this.client.subscribe(toSend, opts, (err?: Error, granted?: any) => {
      if (err) {
        this.log('[MQTT] subscribe failed', err)
        return
      }
      // 标记为 broker 已订阅
      toSend.forEach(t => this.brokerSubs.add(t))
      this.log('[MQTT] subscribed to', toSend, 'granted=', granted)
    })
  }

  /**
   * subscribeWhenReady()
   * - 如果当前未连接，则先等待连接成功再执行 subscribe
   * - 适用于必须确认订阅时使用
   */
  public async subscribeWhenReady(topics: string | string[]): Promise<void> {
    await this.ensureConnected()
    this.subscribe(topics)
  }

  /**
   * unsubscribe()
   * - 从本地 subs 与 brokerSubs 中移除
   * - 若已连接会向 broker 发起 unsubscribe
   */
  public unsubscribe(topics: string | string[] | string): void {
    const list = Array.isArray(topics) ? topics : [topics]
    list.forEach(t => {
      this.subs.delete(t)
      this.brokerSubs.delete(t)
    })
    this.persistSubscriptions()

    if (!this.client || !this.isConnected) return

    this.client.unsubscribe(list, (err?: Error) => {
      if (err) {
        this.log('[MQTT] unsubscribe failed', err)
      } else {
        this.log('[MQTT] unsubscribed', list)
      }
    })
  }

  /**
   * publish()
   * - 在线直接 publish（使用 preparePayload 转换 payload）
   * - 离线则放入离线队列，队列有最大长度限制（环形替换最旧）
   * - opts 可覆盖 qos/retain 等
   */
  public publish(
    topic: string,
    payload: unknown,
    opts?: Partial<IClientPublishOptions>
  ): void {
    // 若未连接，离线入队列
    if (!this.client || !this.isConnected) {
      if (this.offlineQueue.length < this.config.maxQueue) {
        this.offlineQueue.push({ topic, payload })
      } else {
        // 队列满则丢弃最早的，再 push 新项（避免内存无限增长）
        this.offlineQueue.shift()
        this.offlineQueue.push({ topic, payload })
      }
      this.log('[MQTT] offline, queued publish', topic)
      return
    }

    const payloadArg = preparePayload(payload)
    const publishOpts: IClientPublishOptions = {
      qos: this.config.qos,
      ...(opts ?? {})
    }
    try {
      this.client.publish(topic, payloadArg, publishOpts, (err?: Error) => {
        if (err) {
          // 出错则入队重试
          if (this.offlineQueue.length < this.config.maxQueue) {
            this.offlineQueue.push({ topic, payload })
          }
          this.log('[MQTT] publish error, queued', err)
        }
      })
    } catch (e) {
      // 同步异常也安全地入队
      if (this.offlineQueue.length < this.config.maxQueue) {
        this.offlineQueue.push({ topic, payload })
      }
      this.log('[MQTT] publish exception, queued', e)
    }
  }

  /**
   * publishWhenReady()
   * - 等待连接成功后再 publish
   */
  public async publishWhenReady(
    topic: string,
    payload: unknown,
    opts?: Partial<IClientPublishOptions>
  ): Promise<void> {
    await this.ensureConnected()
    this.publish(topic, payload, opts)
  }

  /**
   * on()
   * - 注册消息处理器（支持通配符 +/#）
   * - 注册时会自动触发 subscribe（逻辑订阅）
   */
  public on(topicFilter: string, handler: Handler): void {
    if (!this.handlers.has(topicFilter)) {
      this.handlers.set(topicFilter, new Set())
    }
    this.handlers.get(topicFilter)!.add(handler)

    // 注册 handler 的同时自动订阅该 filter（幂等）
    this.subscribe(topicFilter)
  }

  /**
   * off()
   * - 注销 handler；如果未传 handler 则移除该 filter 的所有 handler
   * - 不自动 unsubscribe（由用户决定是否取消订阅）
   */
  public off(topicFilter: string, handler?: Handler): void {
    if (!handler) {
      this.handlers.delete(topicFilter)
      return
    }
    this.handlers.get(topicFilter)?.delete(handler)
  }

  /** 添加/移除 connect/disconnect 钩子（用于更新 UI 等） */
  public addConnectHook(fn: () => void): void {
    this.connectHooks.add(fn)
  }
  public removeConnectHook(fn: () => void): void {
    this.connectHooks.delete(fn)
  }
  public addDisconnectHook(fn: () => void): void {
    this.disconnectHooks.add(fn)
  }
  public removeDisconnectHook(fn: () => void): void {
    this.disconnectHooks.delete(fn)
  }

  /* ===================== 内部方法 ===================== */

  /**
   * ensureConnected()
   * - 确保已连接：若正在连接则等待 pendingConnect，否则触发 connect()
   * - 使用 pendingConnect 避免并发多次连接
   */
  private async ensureConnected(): Promise<void> {
    if (this.isConnected && this.client) return
    if (!this.pendingConnect) {
      this.pendingConnect = this.connect()
      try {
        await this.pendingConnect
      } finally {
        // 双保险：确保 pendingConnect 重置
        this.pendingConnect = null
      }
      return
    }
    await this.pendingConnect
  }

  /**
   * routeMessage()
   * - 将到达的消息分发给所有匹配的 handler
   * - 支持精确匹配与通配符匹配（先精确再通配）
   */
  private routeMessage(topic: string, payload: unknown): void {
    // 1. 精确匹配优先
    const exact = this.handlers.get(topic)
    if (exact) {
      exact.forEach(h => safeCallHandler(h, payload, topic))
    }

    // 2. 遍历所有注册的 filter，进行通配符匹配
    for (const [filter, set] of this.handlers.entries()) {
      if (filter === topic) continue
      if (matchTopic(filter, topic)) {
        set.forEach(h => safeCallHandler(h, payload, topic))
      }
    }
  }

  /**
   * persistSubscriptions()
   * - 将 subs（逻辑订阅集合）序列化到 localStorage
   * - try/catch 以防浏览器隐私模式或 quota 限制导致异常
   */
  private persistSubscriptions(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.subs]))
    } catch (e) {
      this.log('[MQTT] persist subscriptions failed', e)
    }
  }

  /**
   * restoreSubscriptions()
   * - 启动时从 localStorage 读取并恢复 subs（不直接向 broker 发起请求，连接后会 flush）
   */
  private restoreSubscriptions(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const arr = JSON.parse(raw) as string[]
      arr.forEach(t => this.subs.add(t))
    } catch (e) {
      this.log('[MQTT] restore subscriptions failed', e)
    }
  }

  /**
   * flushPending()
   * - 在 connect 成功后调用：批量向 broker 发送未发送的订阅
   * - 按间隔平滑发送离线队列，避免短时间内刷爆 broker
   */
  private flushPending(): void {
    if (!this.client || !this.isConnected) return

    // 1) 恢复订阅：发送那些 broker 未知的 topic
    const toSubscribe = [...this.subs].filter(t => !this.brokerSubs.has(t))
    if (toSubscribe.length > 0) {
      const opts: IClientSubscribeOptions = { qos: this.config.qos }
      try {
        this.client.subscribe(toSubscribe, opts, (err?: Error) => {
          if (err) {
            this.log('[MQTT] restore subscribe failed', err)
            return
          }
          toSubscribe.forEach(t => this.brokerSubs.add(t))
          this.log('[MQTT] restored subs', toSubscribe)
        })
      } catch (e) {
        this.log('[MQTT] restore subscribe exception', e)
      }
    }

    // 2) flush 离线队列：按顺序并加小间隔逐条发送（避免突发洪峰）
    if (this.offlineQueue.length > 0) {
      const q = [...this.offlineQueue]
      this.offlineQueue = []
      q.forEach((item, idx) => {
        setTimeout(() => {
          try {
            this.publish(item.topic, item.payload)
          } catch (e) {
            // 如果 publish 抛出同步异常，则重新入队（有限制）
            if (this.offlineQueue.length < this.config.maxQueue) {
              this.offlineQueue.push(item)
            }
          }
        }, idx * 20) // 每条间隔 20ms（可根据需要调节）
      })
    }
  }

  /** invokeConnectHooks: 安全调用所有连接钩子（catch 防止单个钩子抛错影响其它钩子） */
  private invokeConnectHooks(): void {
    this.connectHooks.forEach(h => {
      try {
        h()
      } catch (e) {
        this.log('[MQTT] connectHook error', e)
      }
    })
  }

  /** invokeDisconnectHooks: 安全调用断开钩子 */
  private invokeDisconnectHooks(): void {
    this.disconnectHooks.forEach(h => {
      try {
        h()
      } catch (e) {
        this.log('[MQTT] disconnectHook error', e)
      }
    })
  }

  /** log: 受 debug 控制的内部日志打印 */
  private log(...args: unknown[]): void {
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug(...args)
    }
  }
}

/* ===================== 辅助函数（文件级） ===================== */

/**
 * preparePayload()
 * - 将各种 payload 安全转换为 Buffer 或 string，适配 mqtt.publish 的参数
 * - 支持 Uint8Array / ArrayBuffer / string / JSON-able object
 */
function preparePayload(payload: unknown): string | Buffer {
  if (payload instanceof Uint8Array) {
    return Buffer.from(payload)
  }
  if (payload instanceof ArrayBuffer) {
    return Buffer.from(new Uint8Array(payload))
  }
  if (typeof payload === 'string') return payload
  try {
    return JSON.stringify(payload)
  } catch {
    return String(payload)
  }
}

/** safeCallHandler(): 安全调用 handler，捕获其内部异常并记录日志，保证不影响主流程 */
function safeCallHandler(fn: Handler, payload: unknown, topic: string): void {
  try {
    fn(payload, topic)
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[MQTT] handler error', e)
  }
}

/** normalizeQoS(): 将可能的 qos 值规范化为 0|1|2（默认 1） */
function normalizeQoS(q?: number): QoS {
  if (q === 0 || q === 1 || q === 2) return q
  return 1
}

/**
 * matchTopic()
 * - MQTT 订阅过滤器匹配函数，支持 + 和 #
 * - 规则要点：
 *   - # 必须是最后一段，并且可匹配任意层级（包括空层）
 *   - + 匹配单个层级
 *   - 精确匹配需要段数相等（除 #）
 */
function matchTopic(filter: string, topic: string): boolean {
  // 快速路径：完全相等
  if (filter === topic) return true

  const f = filter.split('/')
  const t = topic.split('/')

  for (let i = 0; i < f.length; i++) {
    const fp = f[i]
    if (fp === '#') {
      // 多级通配符只有在 filter 的最后一节有效
      return i === f.length - 1
    }
    if (fp === '+') {
      // 单级通配符需要 topic 在该位置存在一层
      if (t[i] === undefined) return false
      continue
    }
    // 字面量匹配
    if (t[i] === undefined) return false
    if (fp !== t[i]) return false
  }

  // 所有 filter 节匹配完成，只有在 topic 层数相等时认为匹配（没有剩余未匹配的 topic 层）
  return f.length === t.length
}

export default MqttClient
