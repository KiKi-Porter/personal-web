import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base 说明：
// - 本地开发 / 直接双击 dist 预览：base 用 './'（相对路径），最省心。
// - 部署到 GitHub Pages：
//   · 绑定自定义域名（如 https://kikikiki.icu/）→ 用根路径 '/'（当前生产环境）
//   · 或 用户名.github.io/仓库名/ 的默认地址 → 用 '/<仓库名>/'
//   由 GitHub Actions 构建时通过环境变量 VITE_BASE_PATH 传入，本项目生产设为 '/'。
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
})
