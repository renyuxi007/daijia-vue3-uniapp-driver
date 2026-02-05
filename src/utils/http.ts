import { useDriverStore } from '@/stores'

const baseURL = 'http://localhost:8602'

const httpInterceptor = {
  invoke(options: UniApp.RequestOptions) {
    // 1. 非 http 开头拼接 baseURL
    if (!/^https?:\/\//.test(options.url!)) {
      options.url = baseURL + options.url
    }

    // 2. 请求超时
    options.timeout = 10000

    // 3. 添加 header
    const driverStore = useDriverStore()
    options.header = {
      ...options.header,
      'X-Client-Type': 'WeChatMiniProgram',
      ...(driverStore.tokenResult && {
        token: driverStore.tokenResult.token
      })
    }

    return options
  },

  success(res: any) {
    return res
  },

  fail(err: any) {
    return err
  }
}

uni.addInterceptor('request', httpInterceptor)
// uni.addInterceptor('uploadFile', httpInterceptor)

// =============================
// HTTP 请求封装
// =============================
type Data<T> = {
  code: string
  message: string
  data: T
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
        console.log('请求头：', options.header)
        console.log('url', options.url)

        // HTTP 成功
        if (res.statusCode >= 200 && res.statusCode < 300) {
          if (!res.data) {
            return resolve({
              code: '200',
              message: 'OK',
              data: null as any
            })
          }

          const response = res.data as Data<T>
          console.log('后端响应结果', response)

          // 用户未登录
          if (Number(response.code) === 208) {
            uni.showToast({ title: '用户未登录，请重新登录', icon: 'none' })
            uni.navigateTo({ url: '/pages/login/login' })
            return reject(response)
          }

          return resolve(response)
        }

        // 401
        if (res.statusCode === 401) {
          const driverStore = useDriverStore()
          driverStore.clearLogin()
          uni.showToast({ title: '登录状态已过期，请重新登录', icon: 'none' })
          uni.navigateTo({ url: '/pages/login/login' })
          return reject(res)
        }

        // 其他错误
        uni.showToast({
          title: (res.data as Data<T>).message || '请求错误',
          icon: 'none'
        })
        reject(res)
      },

      fail: err => {
        uni.showToast({
          icon: 'none',
          title: '网络异常，请检查您的网络连接'
        })
        reject(err)
      }
    })
  })
}
