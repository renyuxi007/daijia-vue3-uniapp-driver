import { http } from '@/utils/http'

export const getPresignedUrlAPI = (ext: string) => {
  return http<string>({
    url: '/file/getPresignedUrl',
    method: 'GET',
    params: { ext }
  })
}

export const deleteFileAPI = (url: string) => {
  return http<boolean>({
    url: '/file/deleteFile',
    method: 'POST',
    params: { url }
  })
}
