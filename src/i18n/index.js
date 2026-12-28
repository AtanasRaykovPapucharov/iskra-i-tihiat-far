// Двата езика. Нов текст се добавя и в bg.js, и в en.js; `npm run test:i18n` проверява дали си съответстват.
import { watch } from 'vue'
import { createI18n } from 'vue-i18n'
import { Lang } from 'quasar'
import qBg from 'quasar/lang/bg'
import qEn from 'quasar/lang/en-US'
import bg from './bg.js'
import en from './en.js'
import { save } from '@/stores/progress.js'

export const i18n = createI18n({ legacy: false, globalInjection: true, locale: save.lang, fallbackLocale: 'bg', messages: { bg, en } })
export function startLang () {
  watch(() => save.lang, (l) => {
    i18n.global.locale.value = l; Lang.set(l === 'en' ? qEn : qBg)
    document.documentElement.lang = l; document.title = i18n.global.t('title')
  }, { immediate: true })
}
