import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { quasar, transformAssetUrls } from '@quasar/vite-plugin'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  plugins: [vue({ template: { transformAssetUrls } }), quasar(), viteSingleFile()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  publicDir: false,
  build: { outDir: 'dist/single', assetsInlineLimit: 1e8, rollupOptions: { input: 'single.html' } }
})
