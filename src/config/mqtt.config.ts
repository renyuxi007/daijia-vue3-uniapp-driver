// config/mqtt.config.ts
export const brokers = {
  dev: {
    url: 'wx://127.0.0.1:8083/mqtt', // 支持 WebSocket
    clientId: `driver-${Date.now()}`,
    username: 'admin',
    password: 'qwer1234',
    qos: 1 as 0 | 1 | 2, // ✅ 类型断言
    keepalive: 30, // 心跳秒数
    desc: '本地开发 EMQX (wx)'
  },
  prod: {
    url: 'wxs://mqtt.example.com:8084/mqtt',
    desc: '生产 wxs'
  }
}

export const defaultBroker = brokers.dev
