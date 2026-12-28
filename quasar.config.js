import { defineConfig } from '@quasar/app-vite'

export default defineConfig(() => ({
  boot: ['i18n'],
  css: ['app.scss'],
  build: { vueRouterMode: 'hash', publicPath: './' },
  devServer: { open: true },
  framework: { lang: 'bg', iconSet: 'svg-material-icons-round', plugins: ['Dialog', 'Notify'], config: { brand: { primary: '#0f6b74', secondary: '#f0644a', accent: '#ffc93f', dark: '#17333f' } } }
}))
