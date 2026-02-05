import CryptoJS from 'crypto-js';

// 统一导出类型
type AESData = string | Record<string, any>;

class UniAppCrypto {
  private readonly key: CryptoJS.lib.WordArray;
  private readonly iv: CryptoJS.lib.WordArray;

  constructor() {
    const keyString = this.generateAppKey();
    const ivString = this.generateIV();
    this.key = CryptoJS.enc.Utf8.parse(keyString);
    this.iv = CryptoJS.enc.Utf8.parse(ivString);
  }

  /** 生成应用唯一密钥（基于设备与应用信息） */
  private generateAppKey(): string {
    try {
      const deviceInfo = uni.getSystemInfoSync();
      console.log('deviceInfo', deviceInfo);
      // 动态导入防止打包时报错
      const rawKey = `${deviceInfo.platform}-${deviceInfo.model}-ABC123RYX`;
      return CryptoJS.SHA256(rawKey).toString().substring(0, 32);
    } catch (error) {
      console.warn('获取设备信息失败，使用默认密钥');
      return 'DEFAULT_SECRET_KEY_2025_32BYTES';
    }
  }

  /** 生成初始化向量（IV） */
  private generateIV(): string {
    // return CryptoJS.MD5(Date.now().toString()).toString().substring(0, 16)
    return CryptoJS.MD5('STATIC_IV_2025').toString().substring(0, 16);
  }

  /** AES 加密 */
  public encryptAES(data: AESData): string | null {
    try {
      const jsonString = typeof data === 'object' ? JSON.stringify(data) : data;
      const encrypted = CryptoJS.AES.encrypt(jsonString, this.key, {
        iv: this.iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      return encrypted.toString();
    } catch (error) {
      console.error('❌ AES 加密失败:', error);
      return null;
    }
  }

  /** AES 解密 */
  public decryptAES(encryptedData: string): AESData | null {
    try {
      console.log(encryptedData);
      const decrypted = CryptoJS.AES.decrypt(encryptedData, this.key, {
        iv: this.iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      const result = decrypted.toString(CryptoJS.enc.Utf8);

      try {
        return JSON.parse(result);
      } catch {
        return result;
      }
    } catch (error) {
      console.error('❌ AES 解密失败:', error);
      return null;
    }
  }

  /** 哈希函数（MD5） */
  public hashMD5(data: string): string {
    return CryptoJS.MD5(data).toString();
  }

  /** 哈希函数（SHA256） */
  public hashSHA256(data: string): string {
    return CryptoJS.SHA256(data).toString();
  }

  /** Base64 编码 */
  public base64Encode(data: string): string {
    return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(data));
  }

  /** Base64 解码 */
  public base64Decode(encoded: string): string {
    return CryptoJS.enc.Base64.parse(encoded).toString(CryptoJS.enc.Utf8);
  }
}

export default new UniAppCrypto();
