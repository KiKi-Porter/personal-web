import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 让打包后的 dist 可以直接双击 index.html 打开预览
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
})
