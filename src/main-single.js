// Вход за версията в един HTML файл (npm run build:single)
import { createApp } from 'vue'
import { Quasar, Dialog } from 'quasar'
import iconSet from 'quasar/icon-set/svg-material-icons-round'
import { createRouter, createMemoryHistory } from 'vue-router'
import 'quasar/src/css/index.sass'
import '@/css/app.scss'
import App from './App.vue'
import { i18n, startLang } from './i18n/index.js'
import routes from './router/routes.js'
const router = createRouter({ history: createMemoryHistory(), routes })
const app = createApp(App).use(Quasar, { iconSet, plugins: { Dialog }, config: { brand: { primary: '#0f6b74', secondary: '#f0644a', accent: '#ffc93f', dark: '#17333f' } } }).use(i18n).use(router)
startLang(); app.mount('#q-app')
