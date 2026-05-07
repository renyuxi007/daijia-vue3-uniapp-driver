import { useDriverStore } from '@/stores'
import type { Data } from '@/types/base'

// const platform = (import.meta as any).env?.UNI_PLATFORM as string | undefined
// const fallbackBaseURL = platform === 'h5' ? 'http://localhost:8601' : ''
// const rawBaseURL = (import.meta.env.VITE_API_BASE_URL || fallbackBaseURL).trim()
// const baseURL = rawBaseURL.replace(/\/$/, '')
const baseURL = 'http://localhost:8602'
let isRedirectingToLogin = false

const httpInterceptor = {
  invoke(options: UniApp.RequestOptions) {
    const driverStore = useDriverStore()
    const requestUrl = options.url || ''
    // 1. 非 http 开头拼接 baseURL
    if (!/^https?:\/\//.test(requestUrl)) {
      options.url = baseURL + options.url
    }
    // 2. 请求超时
    options.timeout = 10000
    // 3. 添加 header
    options.header = {
      ...options.header,
      'X-Client-Type': 'WeChatMiniProgram',
      ...(driverStore.tokenResult && {
        token: driverStore.tokenResult.token,
      }),
    }
    return options
  },
  success(res: any) {
    return res
  },
  fail(err: any) {
    return err
  },
}

uni.addInterceptor('request', httpInterceptor)
// uni.addInterceptor('uploadFile', httpInterceptor)
function handle401() {
  if (isRedirectingToLogin) return
  isRedirectingToLogin = true
  uni.showToast({
    title: '登录状态已过期，请重新登录',
    icon: 'none',
  })
  // 推荐用 reLaunch
  uni.reLaunch({
    url: '/pages/login/login',
    complete: () => {
      setTimeout(() => {
        isRedirectingToLogin = false
      }, 1000)
    },
  })
}
// 统一错误处理
const handleError = (res: any, reject: (reason?: any) => void) => {
  const driverStore = useDriverStore()
  const errorMessage = (res.data as Data<any>)?.message

  switch (res.statusCode) {
    case 400:
      void uni.showToast({ title: errorMessage || '请求错误', icon: 'none' })
      break
    case 401:
      driverStore.clearLogin()
      handle401()
      break
    case 403:
      void uni.showToast({ title: errorMessage || '您没有权限访问该资源', icon: 'none' })
      break
    case 500:
      void uni.showToast({ title: errorMessage || '服务器内部错误', icon: 'none' })
      break
    default:
      void uni.showToast({ title: errorMessage || '请求错误', icon: 'none' })
  }

  reject(new Error(errorMessage || '请求错误'))
}

export const http = <T>(options: UniApp.RequestOptions & { params?: any }) => {
  return new Promise<Data<T>>((resolve, reject) => {
    // 处理 GET params
    if (options.params) {
      const search = Object.keys(options.params)
        .map(key => `${key}=${encodeURIComponent(options.params[key])}`)
        .join('&')
      options.url += (options.url.includes('?') ? '&' : '?') + search
    }

    uni.request({
      ...options,
      success: res => {
        console.debug('请求头：', options.header)
        console.debug('url', options.url)
        console.debug('后端响应结果', res.data)

        // HTTP 成功
        if (res.statusCode === 200) {
          if (!res.data) {
            return resolve({
              code: '1000',
              message: 'OK',
              data: null as any,
            })
          }
          const response = res.data as Data<T>
          // 业务成功
          if (Number(response.code) === 1000) {
            return resolve(response)
          } else {
            void uni.showToast({ title: response.message || '请求错误', icon: 'none' })
            return reject(new Error(response.message || '请求错误'))
          }
        }
        // HTTP 错误
        handleError(res, reject)
      },

      fail: err => {
        void uni.showToast({
          icon: 'none',
          title: '网络异常，请检查您的网络连接',
        })
        reject(new Error(err?.errMsg || '网络异常'))
      },
    })
  })
}
