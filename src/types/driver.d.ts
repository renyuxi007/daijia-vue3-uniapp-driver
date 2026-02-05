/**
 * 司机登录返回结果 去除openId
 */
export type LoginResult = {
  // 司机用户id
  id?: number
  // 司机昵称
  nickname?: string
  // 性别
  gender?: string
  // 头像
  avatarUrl?: string
  // 是否完成人脸识别建模
  isArchiveFace?: boolean
  // 认证状态 0:未认证 1：审核中 2：认证通过 -1：认证未通过
  authStatus?: number
  // 获取用户信息的时间：用户信息过期判断
  time?: number
  // 登录token
  token?: string
}

/** token信息 */
export type TokenResult = {
  token: string
  expiresInSeconds: number
}

/**
 * 司机登录页面的展示信息
 */
export type DriverView = {
  name: string
  avatar: string
  loggedIn: boolean
}

// 司机认证信息
export interface DriverAuthInfo {
  driverId: number
  phone: string
  name: string
  gender: string
  birthday: string
  idcardNo: string
  idcardAddress: string
  idcardExpire: string
  idcardFrontUrl: string
  idcardFrontShowUrl: string
  idcardBackUrl: string
  idcardBackShowUrl: string
  idcardHandUrl: string
  idcardHandShowUrl: string
  driverLicenseClazz: string
  driverLicenseNo: string
  driverLicenseExpire: string
  driverLicenseIssueDate: string
  driverLicenseFrontUrl: string
  driverLicenseFrontShowUrl: string
  driverLicenseBackUrl: string
  driverLicenseBackShowUrl: string
  driverLicenseHandUrl: string
  driverLicenseHandShowUrl: string
  contactName: string
  contactPhone: string
  contactRelationship: string
}

// 更新司机认证信息表单
export interface UpdateDriverAuthInfoForm {
  driverId: number
  nickname: string
  avatarUrl: string
  phone: string
  name: string
  gender: string
  birthday: string
  idcardNo: string
  idcardAddress: string
  idcardExpire: string
  idcardFrontUrl: string
  idcardBackUrl: string
  idcardHandUrl: string
  driverLicenseClazz: string
  driverLicenseNo: string
  driverLicenseExpire: string
  driverLicenseIssueDate: string
  driverLicenseFrontUrl: string
  driverLicenseBackUrl: string
  driverLicenseHandUrl: string
  contactName: string
  contactPhone: string
  contactRelationship: string
}

// 司机人脸模型表单
export interface DriverFaceModelForm {
  driverId: number
  imageBase64: string
}

// 司机上线表单
export interface DriverOnlineForm {
  driverId: number
  lng: number
  lat: number
}
// 司机下线表单
export interface DriverOfflineForm {
  driverId: number
  lng: number
  lat: number
}
