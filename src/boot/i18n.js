import { defineBoot } from '@quasar/app-vite'
import { i18n, startLang } from '@/i18n/index.js'

export default defineBoot(({ app }) => { app.use(i18n); startLang() })
