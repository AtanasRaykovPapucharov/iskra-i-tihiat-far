import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { quasar, transformAssetUrls } from '@quasar/vite-plugin'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
// Библиотека съдържа буквален знак U+FFFD; записваме го като \\ufffd, за да е чист HTML файлът
const cleanChars = { name: 'clean-chars', closeBundle () { const f = 'dist/single/single.html'; writeFileSync(f, readFileSync(f, 'utf8').replaceAll('\ufffd', '\\ufffd')) } }
export default defineConfig({
  plugins: [vue({ template: { transformAssetUrls } }), quasar(), viteSingleFile(), cleanChars],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  publicDir: false,
  build: { outDir: 'dist/single', assetsInlineLimit: 1e8, rollupOptions: { input: 'single.html' } }
})
