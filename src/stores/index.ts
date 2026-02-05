import { createPinia } from 'pinia'
import piniaPluginPersistedState from 'pinia-plugin-persistedstate'
// 创建pinia实例
const pinia = createPinia()
// 使用持久化存储插件
pinia.use(piniaPluginPersistedState)
// 默认导出，给main.ts使用
export default pinia
// 模块统一导出
export * from './modules/driver'
// export * from './modules/order'
