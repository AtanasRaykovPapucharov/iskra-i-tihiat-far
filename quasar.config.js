import { defineConfig } from '@quasar/app-vite'

export default defineConfig(() => ({
  boot: ['gbh', 'i18n'], // 'gbh' първи: напредъкът от облака на хъба
  css: ['app.scss'],
  build: {
    vueRouterMode: 'hash', publicPath: './',
    // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
    viteVuePluginOptions: { template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } } }
  },
  devServer: { open: true },
  framework: { lang: 'bg', iconSet: 'svg-material-icons-round', plugins: ['Dialog', 'Notify'], config: { brand: { primary: '#0f6b74', secondary: '#f0644a', accent: '#ffc93f', dark: '#17333f' } } }
}))
