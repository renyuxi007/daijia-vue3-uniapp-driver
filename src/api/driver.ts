import type {
  DriverAuthInfo,
  DriverFaceModelForm,
  DriverOfflineForm,
  DriverOnlineForm,
  LoginResult,
  TokenResult,
  UpdateDriverAuthInfoForm,
} from '@/types/driver'
import { http } from '@/utils/http'

/**
 * 登录获取token
 * @param code
 * @returns
 */
export const getLoginAPI = (code: string) => {
  return http<TokenResult>({
    method: 'GET',
    url: `/driver/login/${code}`,
  })
}

/**
 * 获取司机的登录信息
 * @returns
 */
export const getDriverLoginInfoAPI = () => {
  return http<LoginResult>({
    method: 'GET',
    url: '/driver/getDriverLoginInfo',
  })
}

/**
 * 获取司机的认证信息
 * @returns
 */
export const getDriverAuthInfoAPI = () => {
  return http<DriverAuthInfo>({
    method: 'GET',
    url: '/driver/getDriverAuthInfo',
  })
}

/**
 * 更新司机认证信息
 * @param data
 * @returns
 */
export const updateDriverAuthInfoAPI = (data: UpdateDriverAuthInfoForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/driver/updateDriverAuthInfo',
    data,
  })
}

/**
 * 创建司机人脸模型
 * @param data
 * @returns
 */
export const creatDriverFaceModelAPI = (data: DriverFaceModelForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/driver/creatDriverFaceModel',
    data,
  })
}

/**
 * 判断司机当日是否进行过人脸识别
 * @returns
 */
export const isFaceRecognitionAPI = () => {
  return http<boolean>({
    method: 'GET',
    url: '/driver/isFaceRecognition',
  })
}

/**
 * 验证司机人脸
 * @param data
 * @returns
 */
export const verifyDriverFaceAPI = (data: DriverFaceModelForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/driver/verifyDriverFace',
    data,
  })
}

/**
 * 开启接单服务
 * @returns
 */
// export const startServiceAPI = () => {
//   return http<boolean>({
//     method: 'GET',
//     url: `/driver/startService`
//   })
// }
export const driverOnlineAPI = (data: DriverOnlineForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/driver/online',
    data,
  })
}

/**
 * 停止接单服务
 * @returns
 */
// export const stopServiceAPI = () => {
//   return http<boolean>({
//     method: 'GET',
//     url: '/driver/stopService'
//   })
// }
export const driverOfflineAPI = (data: DriverOfflineForm) => {
  return http<boolean>({
    method: 'POST',
    url: '/driver/offline',
    data,
  })
}
