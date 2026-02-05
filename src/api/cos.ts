import type { CosUploadVo } from '@/types/cos'
import { http } from '@/utils/http'

/**
 * 上传文件
 * @param file 文件对象
 * @param path 上传路径，默认为 'auth'
 * @returns
 */
export const uploadFileAPI = (file: File, path: string = 'auth') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('path', path)

  return http<CosUploadVo>({
    method: 'POST',
    url: '/cos/upload',
    data: formData,
    header: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
