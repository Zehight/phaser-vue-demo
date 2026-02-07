import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 配置文件
export default defineConfig({
  plugins: [vue()],
  // 配置服务器
  server: {
    port: 3000,
    open: true // 自动打开浏览器
  },
  // 构建配置
  build: {
    outDir: 'dist'
  }
})
