export interface MqttConfig {
  // 基本信息
  url: string
  clientId: string
  username?: string
  password?: string

  // 会话设置
  clean?: boolean
  keepalive?: number
  reconnectPeriod?: number
  connectTimeout?: number
  protocolVersion?: 4 | 5

  // 默认 QoS
  qos?: 0 | 1 | 2

  // 遗嘱消息（可选）
  will?: {
    topic: string
    payload: string | ArrayBuffer
    qos?: 0 | 1 | 2
    retain?: boolean
  }

  // WebSocket 配置（H5）
  wsOptions?: Record<string, any>

  // 小程序专用
  protocol?: 'wx' | 'wxs'
  createSocket?: (url: string) => any

  // MQTT5 特性（可选）
  properties?: Record<string, any>
}
