// utils/ws.ts
type WSStatus = 'CONNECTING' | 'OPEN' | 'CLOSED' | 'RECONNECTING'

export class WebSocketClient {
  private url: string
  private socket: UniApp.SocketTask | null = null
  private status: WSStatus = 'CLOSED'
  private reconnectTimer: number | null = null
  private heartbeatTimer: number | null = null
  private reconnectAttempts = 0

  private HEARTBEAT_INTERVAL = 15000 // 心跳间隔 15s
  private RECONNECT_INTERVAL = 5000 // 重连间隔 5s
  private MAX_RECONNECT = 10 // 最大重连次数

  constructor(url: string) {
    this.url = url
  }

  // ---- 初始化连接 ----
  connect() {
    if (this.status === 'OPEN' || this.status === 'CONNECTING') return

    this.status = 'CONNECTING'
    console.log('[WS] connecting...', this.url)

    const socketTask = uni.connectSocket({
      url: this.url,
      complete: () => {
        console.log('[WS] is connect completed')
      }
    })
    this.socket = socketTask as UniApp.SocketTask

    this.socket.onOpen(() => {
      console.log('[WS] connected')
      this.status = 'OPEN'
      this.reconnectAttempts = 0

      this.startHeartbeat()
    })

    this.socket.onMessage(msg => {
      console.log('[WS] message: ', msg.data)
      this.onMessage(JSON.parse(msg.data))
    })

    this.socket.onClose(() => {
      console.log('[WS] closed')
      this.status = 'CLOSED'
      this.stopHeartbeat()
      this.reconnect()
    })

    this.socket.onError(() => {
      console.log('[WS] error')
      this.status = 'CLOSED'
      this.stopHeartbeat()
      this.reconnect()
    })
  }

  // ---- 发送消息 ----
  send(msg: any) {
    if (this.status === 'OPEN') {
      this.socket?.send({ data: JSON.stringify(msg) })
    } else {
      console.warn('[WS] send failed, socket not open')
    }
  }

  // ---- 心跳包 ----
  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      this.send({ type: 'ping', time: Date.now() })
    }, this.HEARTBEAT_INTERVAL) as any
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer)
  }

  // ---- 重连 ----
  private reconnect() {
    if (this.status === 'RECONNECTING') return
    if (this.reconnectAttempts >= this.MAX_RECONNECT) return

    this.status = 'RECONNECTING'
    this.reconnectAttempts++

    console.log(
      `[WS] reconnecting (${this.reconnectAttempts}/${this.MAX_RECONNECT})...`
    )

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, this.RECONNECT_INTERVAL) as any
  }

  // ---- 关闭 ----
  close() {
    this.stopHeartbeat()
    if (this.socket) this.socket.close({})
    this.status = 'CLOSED'
  }

  // ---- 消息回调，外部重写 ----
  onMessage(msg: any) {}
}
