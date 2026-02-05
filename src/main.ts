import { createSSRApp } from 'vue'
import App from './App.vue'
import uViewPro from 'uview-pro'
import pinia from './stores'

export function createApp() {
  const app = createSSRApp(App)
  app.use(uViewPro)
  app.use(pinia)
  return {
    app
  }
}
