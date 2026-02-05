// debounce.ts (工具类)

export class Debounce {
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private delay: number) {}

  /**
   * 防抖函数
   * @param fn 要执行的函数
   * @param args 函数的参数
   */
  debounce(fn: (...args: any[]) => void, ...args: any[]) {
    // 如果之前有定时器存在，清除
    if (this.timer) {
      clearTimeout(this.timer);
    }
    // 设置新的定时器
    this.timer = setTimeout(() => {
      fn(...args); // 执行函数
    }, this.delay);
  }

  /**
   * 取消防抖操作
   */
  cancel() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
