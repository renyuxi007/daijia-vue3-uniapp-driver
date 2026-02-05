// composables/useUploadFile.ts
import { getPresignedUrlAPI, deleteFileAPI } from '@/api/file'

export interface UploadFileResult {
  uploading: boolean
  error?: string
  uploadedUrl?: string
}

export const useUploadFile = () => {
  /**
   * 上传文件到 MinIO
   */
  const uploadFile = async (file: any): Promise<UploadFileResult> => {
    const result: UploadFileResult = {
      uploading: true,
      error: '',
      uploadedUrl: ''
    }

    const extractSuffix = (file: any) => {
      const name =
        file?.name || file?.file?.name || file?.url?.split('/').pop() || ''
      return name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
    }

    const getRealPath = (file: any) => {
      if (file?.file?.path) return file.file.path
      if (file?.url?.startsWith('blob:')) return file.url
      return file.url
    }

    const uploadToMinio = (
      filePath: string,
      presignedUrl: string,
      mime?: string
    ) => {
      return new Promise((resolve, reject) => {
        uni.request({
          url: presignedUrl,
          method: 'PUT',
          header: {
            'Content-Type': mime || 'application/octet-stream'
          },
          data: uni.getFileSystemManager
            ? uni.getFileSystemManager().readFileSync(filePath)
            : filePath,
          success: resolve,
          fail: reject
        })
      })
    }

    try {
      const suffix = extractSuffix(file)
      if (!suffix) return { ...result, error: '无法识别文件类型' }

      const { data: presignedUrl } = await getPresignedUrlAPI(suffix)
      if (!presignedUrl) return { ...result, error: '预签名 URL 获取失败' }

      const realPath = getRealPath(file)
      if (!realPath) return { ...result, error: '文件路径为空' }

      await uploadToMinio(realPath, presignedUrl, file.type)

      result.uploadedUrl = presignedUrl.split('?')[0]
    } catch (err: any) {
      result.error = err?.message || '上传失败'
    } finally {
      result.uploading = false
    }

    return result
  }

  /**
   * 删除 MinIO 文件
   */
  const deleteFile = async (url: string) => {
    if (!url) return
    try {
      await deleteFileAPI(url)
    } catch {
      // 删除失败通常不需要打断流程，但可上报日志
    }
  }

  return { uploadFile, deleteFile }
}
