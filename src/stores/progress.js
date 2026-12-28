// Напредъкът се пази в този браузър (localStorage). Без него играта пак работи.
import { reactive, watch, computed } from 'vue'
import { LEVELS } from '@/game/levels.js'
import { setAudio } from '@/game/audio.js'
import { reportStamp, reportStars } from '@/hub.js'

const KEY = 'iskra-far-v1'
const fresh = () => ({ stars: {}, pages: [], beads: 0, beadsAll: 0, lit: 0, up: { hearts: 0, magnet: 0, light: 0 }, skins: ['coral'], skin: 'coral', stamps: [], seen: [], music: true, sfx: true })
let saved = null
try { saved = JSON.parse(localStorage.getItem(KEY)) } catch { /* няма достъп до паметта */ }
const guess = () => { const l = navigator.languages || [navigator.language || 'bg']; return l.some((x) => /^bg/i.test(x)) ? 'bg' : 'en' }
export const save = reactive({ ...fresh(), lang: saved ? 'bg' : guess(), ...(saved || {}) })
save.up = { ...fresh().up, ...save.up }
watch(save, () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch { /* */ } }, { deep: true })
watch(() => [save.music, save.sfx], ([music, sfx]) => setAudio({ music, sfx }), { immediate: true })

export const starsTotal = computed(() => Object.values(save.stars).reduce((a, s) => a + s, 0))
export const unlocked = (id) => id === 1 || !!save.stars[id - 1]
export const nextLevel = computed(() => LEVELS.find((l) => !save.stars[l.id])?.id || 10)
export const allDone = computed(() => LEVELS.every((l) => save.stars[l.id]))
/** Game Book Hub: напредъкът от облака идва, след като този файл вече е прочел паметта */
export function reloadSave () {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s) Object.assign(save, { ...fresh(), ...s, up: { ...fresh().up, ...s.up } })
  } catch { /* няма достъп до паметта */ }
}
export const reset = () => Object.assign(save, fresh(), { music: save.music, sfx: save.sfx, lang: save.lang })

export function rate (s) {
  return [true, s.total === 0 || (s.found || 0) / s.total >= 0.75, s.hits <= 1] // край · 75% светлинки · най-много 1 удар
}
export function finish (id, s) {
  const got = rate(s); const n = got.filter(Boolean).length
  save.stars[id] = Math.max(save.stars[id] || 0, n)
  save.beads += s.beads; save.beadsAll += s.beads; save.lit += s.lit
  if (s.page && !save.pages.includes(id)) save.pages.push(id)
  const has = (a, b) => { for (let i = a; i <= b; i++) if (!save.stars[i]) return false; return true }
  const rules = { first: has(1, 1), garden: has(1, 3), copper: has(4, 6), crystal: has(7, 9), keeper: has(10, 10), pages5: save.pages.length >= 5, pages10: save.pages.length >= 10, lit25: save.lit >= 25, beads400: save.beadsAll >= 400, clean: s.hits === 0, stars15: starsTotal.value >= 15, stars30: starsTotal.value >= 30 }
  const news = Object.keys(rules).filter((k) => rules[k] && !save.stamps.includes(k))
  save.stamps.push(...news)
  news.forEach(reportStamp) // Game Book Hub: новите марки → трофеи в профила
  reportStars(starsTotal.value)
  return { got, stamps: news }
}
