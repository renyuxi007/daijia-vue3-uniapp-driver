import type { IdCardOcrVo, DriverLicenseOcrVo } from '@/types/ocr'
import { http } from '@/utils/http'

/**
 * 身份证识别
 * @param file 身份证图片文件
 * @returns 身份证识别结果
 */
export const idCardOcrAPI = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  return http<IdCardOcrVo>({
    method: 'POST',
    url: '/ocr/idCardOcr',
    data: formData,
    header: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 驾驶证识别
 * @param file 驾驶证图片文件
 * @returns 驾驶证识别结果
 */
export const driverLicenseOcrAPI = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  return http<DriverLicenseOcrVo>({
    method: 'POST',
    url: '/ocr/driverLicenseOcr',
    data: formData,
    header: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
