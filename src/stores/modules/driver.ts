import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LoginResult, TokenResult } from '@/types/driver'
import secureStorage from '@/utils/secureStorage'

// 用户登录过期时间
const DEFAULT_EXPIRE = 24 * 60 * 60 * 1000 // 24h fallback
export const useDriverStore = defineStore(
  'driver',
  () => {
    // state
    const tokenResult = ref<TokenResult | undefined>(undefined)
    const profile = ref<LoginResult | undefined>(undefined)
    const loginTime = ref<number>(0) // 登录时间（ms）
    const expiresAt = ref<number | undefined>(undefined) // 精确到期时间（ms），如果后端返回 expiresIn 用它

    // getters
    const isLoggedIn = computed(() => {
      if (!tokenResult.value) return false
      // 如果有 expiresAt，用它判断；否则用 loginTime + DEFAULT_EXPIRE
      const now = Date.now()
      if (expiresAt.value) return now < expiresAt.value
      return now - loginTime.value < DEFAULT_EXPIRE
    })

    // 仅更新 profile（比如同步用户信息），不改变 token/expiry
    function setProfile(v: LoginResult) {
      profile.value = v
    }

    // 仅更新 token（一般不推荐单独使用，除非做 refresh）
    function setTokenOnly(newToken: TokenResult) {
      tokenResult.value = newToken
      loginTime.value = Date.now()
      if (newToken.expiresInSeconds) {
        expiresAt.value = Date.now() + newToken.expiresInSeconds * 1000
      }
    }

    // 退出登录 / 清理（关键：把所有登录状态原子清除）
    function clearLogin() {
      tokenResult.value = undefined
      profile.value = undefined
      loginTime.value = 0
      expiresAt.value = undefined

      secureStorage.removeItem('customer')
      // 这里可以触发额外清理逻辑，例如：mqtt.unsubscribeAll(), mqtt.disconnect(), 清除本地缓存等
    }

    // 运行时检查过期并清理（可在 app 启动或每次重要请求前调用）
    function checkExpireAndClear() {
      if (!isLoggedIn.value) {
        clearLogin()
        return true // 已清理
      }
      return false // 仍然有效
    }

    return {
      tokenResult,
      profile,
      loginTime,
      expiresAt,
      isLoggedIn,
      setProfile,
      setTokenOnly,
      clearLogin,
      checkExpireAndClear
    }
  },
  {
    persist: {
      storage: {
        getItem(key: string) {
          const data = secureStorage.getItem(key)
          if (!data) return null
          // 统一过期检测（优先使用 expiresAt）
          const now = Date.now()
          if (data.expiresAt) {
            if (now > data.expiresAt) {
              secureStorage.removeItem(key)
              return null
            }
          } else if (data.loginTime && now - data.loginTime > DEFAULT_EXPIRE) {
            secureStorage.removeItem(key)
            return null
          }
          // 返回 JSON 字符串给 pinia 恢复 state
          return JSON.stringify(data)
        },

        setItem(key: string, value: any) {
          try {
            // value 是 JSON 字符串，需要先解析
            const state = JSON.parse(value)
            // 检查是否是空状态
            if (
              !state ||
              (!state.tokenResult &&
                !state.profile &&
                state.loginTime === 0 &&
                !state.expiresAt)
            ) {
              console.log('检测到空状态，删除存储项')
              secureStorage.removeItem(key)
              return
            }
            // 正常保存非空状态
            secureStorage.setItem(key, value)
          } catch (error) {
            console.error('解析 state 失败:', error)
            // 解析失败也删除存储
            secureStorage.removeItem(key)
          }
        }
      }
    }
    //   storage: {
    //     getItem(key: string) {
    //       const data = secureStorage.getItem(key)
    //       if (!data) return null
    //       const timeNow = Date.now()
    //       const time = data.profile.time
    //       if (timeNow - time > EXPIRE_TIME) {
    //         secureStorage.clear()
    //         return null
    //       }
    //       return JSON.stringify(data)
    //     },
    //     setItem(key: string, value: any) {
    //       if (
    //         value.length === 2 ||
    //         typeof value === undefined ||
    //         typeof value === null
    //       ) {
    //         secureStorage.clear()
    //       } else {
    //         secureStorage.setItem(key, value)
    //       }
    //     }
    //   }
    // }
  }
)
