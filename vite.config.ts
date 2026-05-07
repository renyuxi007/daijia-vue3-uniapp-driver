import { defineConfig } from 'vite'
import uniModule  from '@dcloudio/vite-plugin-uni'
import * as path from 'path'
const uni = (uniModule as any).default || uniModule

export default defineConfig({
  plugins: [uni()],
  css: {
    preprocessorOptions: {
      scss: {
        // api: "modern-compiler", // Element Plus 中的解决办法
        silenceDeprecations: ['legacy-js-api']
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    },
    extensions: ['.ts', '.js', '.vue', '.json']
  },
  server: {
    proxy: {
      '/qqmap': {
        target: 'https://apis.map.qq.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/qqmap/, ''),
        secure: false
      },
      '/mapapi': {
        target: 'https://apis.map.qq.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/mapapi/, ''),
        secure: false
      }
    }
  }
})
