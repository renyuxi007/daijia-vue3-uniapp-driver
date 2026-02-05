import crypto from './crypto';

/**
 * 安全本地存储类
 * 支持 AES 加密 / 解密
 * 兼容微信小程序 + UniApp 环境
 */
class SecureStorage {
  /**
   * 加密存储数据
   * @param key 存储键名
   * @param value 任意类型的数据
   * @param encrypt 是否加密（默认 true）
   * @returns 是否存储成功
   */
  public setItem(key: string, value: any, encrypt: boolean = true): boolean {
    try {
      let storageValue: string | any = value;

      if (encrypt) {
        const encrypted = crypto.encryptAES(value);
        if (!encrypted) throw new Error('加密失败');
        storageValue = encrypted;
      }

      uni.setStorageSync(key, storageValue);
      return true;
    } catch (error) {
      console.error('❌ 安全存储失败:', error);
      return false;
    }
  }

  /**
   * 解密读取数据
   * @param key 存储键名
   * @param decrypt 是否解密（默认 true）
   * @returns 原始值或解密后的值
   */
  public getItem<T = any>(key: string, decrypt: boolean = true): T | null {
    try {
      const storedValue = uni.getStorageSync(key);
      if (storedValue === null || storedValue === undefined) return null;

      if (decrypt) {
        const decrypted = crypto.decryptAES(storedValue);
        return decrypted as T;
      }
      return storedValue as T;
    } catch (error) {
      console.error('❌ 安全读取失败:', error);
      return null;
    }
  }

  /**
   * 批量加密存储
   * @param items 对象形式的键值对
   * @param encrypt 是否加密（默认 true）
   * @returns 存储结果对象 {key: boolean}
   */
  public setMultiple(items: Record<string, any>, encrypt: boolean = true): Record<string, boolean> {
    const results: Record<string, boolean> = {};

    for (const key of Object.keys(items)) {
      results[key] = this.setItem(key, items[key], encrypt);
    }

    return results;
  }

  /**
   * 删除单个存储项
   * @param key 存储键名
   * @returns 是否删除成功
   */
  public removeItem(key: string): boolean {
    try {
      uni.removeStorageSync(key);
      return true;
    } catch (error) {
      console.error('❌ 删除存储项失败:', error);
      return false;
    }
  }

  /**
   * 清空所有存储
   * @returns 是否清空成功
   */
  public clear(): boolean {
    try {
      uni.clearStorageSync();
      return true;
    } catch (error) {
      console.error('❌ 清空存储失败:', error);
      return false;
    }
  }
}

export default new SecureStorage();
