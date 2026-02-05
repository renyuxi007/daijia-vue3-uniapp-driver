// ... existing code ...

// 身份证OCR识别结果
export interface IdCardOcrVo {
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
}

// 驾驶证OCR识别结果
export interface DriverLicenseOcrVo {
  name: string
  driverLicenseClazz: string
  driverLicenseNo: string
  driverLicenseExpire: string
  driverLicenseIssueDate: string
  driverLicenseFrontUrl: string
  driverLicenseFrontShowUrl: string
  driverLicenseBackUrl: string
  driverLicenseBackShowUrl: string
}
