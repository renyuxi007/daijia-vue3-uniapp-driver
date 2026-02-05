<script setup lang="ts">
  import { ref } from 'vue'
  import { onLoad } from '@dcloudio/uni-app'
  import { getDriverLoginInfoAPI, getLoginAPI } from '@/api/driver'
  import { useDriverStore } from '@/stores'
  import type { LoginResult } from '@/types/driver'

  // 登录类型标签
  const loginTabs = ref([
    { name: '微信登录' },
    { name: '验证码登录' },
    { name: '账号登录' }
  ])

  const currentLoginType = ref(0)
  const loading = ref(false)
  const agreed = ref(false)
  const countdown = ref(0)

  // 账号密码表单
  const accountForm = ref({
    username: '',
    password: ''
  })

  // 手机验证码表单
  const phoneForm = ref({
    phone: '',
    code: ''
  })

  // 切换登录方式
  const handleLoginTypeChange = (index: number) => {
    currentLoginType.value = index
  }

  // 账号密码登录
  const handleAccountLogin = () => {
    if (!agreed.value) {
      uni.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    if (!accountForm.value.username || !accountForm.value.password) {
      uni.showToast({
        title: '请输入账号和密码',
        icon: 'none'
      })
      return
    }

    loading.value = true
    // TODO: 调用登录接口
    setTimeout(() => {
      loading.value = false
      uni.showToast({
        title: '登录成功',
        icon: 'success'
      })
      // 跳转到首页
      uni.switchTab({
        url: '/pages/index/index'
      })
    }, 1500)
  }

  // 手机验证码登录
  const handlePhoneLogin = () => {
    if (!agreed.value) {
      uni.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(phoneForm.value.phone)) {
      uni.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    if (!phoneForm.value.code) {
      uni.showToast({
        title: '请输入验证码',
        icon: 'none'
      })
      return
    }

    loading.value = true
    // TODO: 调用登录接口
    setTimeout(() => {
      loading.value = false
      uni.showToast({
        title: '登录成功',
        icon: 'success'
      })
      uni.switchTab({
        url: '/pages/index/index'
      })
    }, 1500)
  }

  // 发送验证码
  const handleSendCode = () => {
    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(phoneForm.value.phone)) {
      uni.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    // TODO: 调用发送验证码接口
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)

    uni.showToast({
      title: '验证码已发送',
      icon: 'success'
    })
  }

  const driverInfo = ref<LoginResult>({})
  // 微信一键登录
  const handleWechatLogin = () => {
    if (!agreed.value) {
      uni.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }
    loading.value = true
    // TODO: 调用微信登录接口
    // #ifdef MP-WEIXIN
    uni.login({
      provider: 'weixin',
      success: async res => {
        try {
          // TODO: 将code发送到后端换取token
          console.log('微信登录成功', res)
          const driverStore = useDriverStore()
          const { data } = await getLoginAPI(res.code)
          // 查看登录结果信息
          console.log('登录结果', data)
          driverStore.setTokenOnly(data)
          const loginInfo = await getDriverLoginInfoAPI()
          // 查看登录的用户信息
          console.log('乘客登录信息', loginInfo)
          driverStore.setProfile(loginInfo.data)
          loading.value = false
          await uni.showToast({
            title: '登录成功',
            icon: 'success'
          })
          setTimeout(() => {
            uni.switchTab({
              url: '/pages/userCenter/userCenter'
            })
          }, 1000)
        } catch (err) {
          console.log(err)
          loading.value = false
        }
      },
      fail: err => {
        console.error('微信登录失败', err)
        loading.value = false
        uni.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    })
    // #endif

    // #ifndef MP-WEIXIN
    setTimeout(() => {
      loading.value = false
      uni.showToast({
        title: '仅支持微信小程序',
        icon: 'none'
      })
    }, 1000)
    // #endif
  }

  // 忘记密码
  const handleForgotPassword = () => {
    uni.showToast({
      title: '请联系客服重置密码',
      icon: 'none'
    })
  }

  // 协议跳转
  const handleProtocol = (type: string) => {
    uni.navigateTo({
      url: `/pages/protocol/protocol?type=${type}`
    })
  }

  const handleChecked = () => {
    agreed.value = !agreed.value
  }
  onLoad(() => {
    console.log('登录页面加载')
  })
</script>

<template>
  <view class="login-container">
    <!-- Logo区域 -->
    <view class="logo-section">
      <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
      <text class="app-name">代驾服务</text>
    </view>

    <!-- 登录方式切换标签 -->
    <view class="login-tabs">
      <u-tabs
        :list="loginTabs"
        :current="currentLoginType"
        @change="handleLoginTypeChange"
        :lineWidth="60"
        :lineHeight="4"
        activeColor="#ff6700"
        inactiveColor="#666666"
      ></u-tabs>
    </view>

    <!-- 微信一键登录 -->
    <view v-if="currentLoginType === 0" class="form-container wechat-login">
      <view class="wechat-icon">
        <u-icon name="weixin-circle-fill" size="80" color="#09bb07"></u-icon>
      </view>
      <view class="wechat-tip">
        <text>点击按钮，使用微信账号快速登录</text>
      </view>
      <view class="submit-btn">
        <u-button
          type="primary"
          :loading="loading"
          @click="handleWechatLogin"
          color="#09bb07"
        >
          微信一键登录
        </u-button>
      </view>
    </view>

    <!-- 手机验证码登录 -->
    <view v-show="currentLoginType === 1" class="form-container">
      <view class="input-item">
        <u-input
          v-model="phoneForm.phone"
          placeholder="请输入手机号"
          prefixIcon="phone"
          :border="true"
          clearable
          maxlength="11"
          height="78"
        ></u-input>
      </view>
      <view class="input-item code-input">
        <u-input
          v-model="phoneForm.code"
          placeholder="请输入验证码"
          prefixIcon="list"
          :border="true"
          clearable
          maxlength="6"
          height="78"
        ></u-input>
        <u-button
          class="code-btn"
          :disabled="countdown > 0"
          @click="handleSendCode"
          color="#ff6700"
        >
          {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
        </u-button>
      </view>
      <view class="submit-btn">
        <u-button
          type="primary"
          :loading="loading"
          @click="handlePhoneLogin"
          color="#ff6700"
        >
          登录
        </u-button>
      </view>
    </view>

    <!-- 账号密码登录 -->
    <view v-show="currentLoginType === 2" class="form-container">
      <view class="input-item">
        <u-input
          v-model="accountForm.username"
          placeholder="请输入账号"
          prefixIcon="account"
          :border="true"
          clearable
          height="80"
        ></u-input>
      </view>
      <view class="input-item">
        <u-input
          v-model="accountForm.password"
          type="password"
          placeholder="请输入密码"
          prefixIcon="lock"
          :border="true"
          clearable
          height="78"
        ></u-input>
      </view>
      <view class="forgot-password">
        <text @click="handleForgotPassword">忘记密码？</text>
      </view>
      <view class="submit-btn">
        <u-button
          type="primary"
          :loading="loading"
          @click="handleAccountLogin"
          color="#ff6700"
        >
          登录
        </u-button>
      </view>
    </view>

    <!-- 协议提示 -->
    <view class="agreement">
      <u-checkbox
        v-model="agreed"
        activeColor="#0163FF"
        :plain="true"
        size="24"
      ></u-checkbox>
      <text class="agreement-text">
        <text @tap="handleChecked">我已阅读并同意</text>
        <text class="link" @click="handleProtocol('user')">《用户协议》</text>
        和
        <text class="link" @click="handleProtocol('privacy')">
          《隐私政策》
        </text>
      </text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
  .login-container {
    min-height: 100vh;
    background: linear-gradient(to bottom, #fff 0%, #f5f5f5 100%);
    padding: 60rpx 40rpx;

    .logo-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 60rpx;

      .logo {
        width: 160rpx;
        height: 160rpx;
        border-radius: 20rpx;
        margin-bottom: 20rpx;
      }

      .app-name {
        font-size: 36rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .login-tabs {
      margin-bottom: 40rpx;
    }

    .form-container {
      .input-item {
        margin-bottom: 30rpx;

        &.code-input {
          display: flex;
          align-items: center;
          gap: 20rpx;

          .code-btn {
            flex-shrink: 0;
            width: 180rpx;
            height: 50px;
          }
        }
      }

      .forgot-password {
        text-align: right;
        margin-bottom: 40rpx;

        text {
          font-size: 28rpx;
          color: #0163ff;
        }
      }

      .submit-btn {
        margin-top: 40rpx;
      }

      &.wechat-login {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 60rpx;

        .wechat-icon {
          margin-bottom: 40rpx;
        }

        .wechat-tip {
          margin-bottom: 60rpx;

          text {
            font-size: 26rpx;
            color: #999;
          }
        }

        .submit-btn {
          width: 100%;
        }
      }
    }

    .agreement {
      display: flex;
      align-items: center;
      justify-content: start;
      margin-top: 40rpx;

      .agreement-text {
        font-size: 24rpx;
        color: #999;
        margin-left: -22rpx;

        .link {
          color: #0163ff;
        }
      }
    }
  }
</style>
