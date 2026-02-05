import secureStorage from './secureStorage'

/**
 * 持久化配置
 * @param expire 过期时间单位毫秒
 * @returns
 */
export const createSecureStorage = (expire: number) => ({
  getItem(key: string) {
    const raw = secureStorage.getItem(key)
    if (!raw) return null

    const now = Date.now()
    const { time, data } = raw

    if (now - time > expire) {
      secureStorage.removeItem(key)
      return null
    }

    return JSON.stringify(data)
  },

  setItem(key: string, value: any) {
    secureStorage.setItem(key, {
      time: Date.now(),
      data: JSON.parse(value)
    })
  }
})
