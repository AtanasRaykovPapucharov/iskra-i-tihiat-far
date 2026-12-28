// Проверява, че двата езика имат еднакви ключове и параметри, и че всеки използван ключ съществува.
import { readdirSync, readFileSync } from 'node:fs'
import bg from '../src/i18n/bg.js'
import en from '../src/i18n/en.js'
import { STORY, SHOP, SKINS, STAMPS } from '../src/game/story.js'
import { LEVELS } from '../src/game/levels.js'
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]])
const B = new Map(flat(bg)); const E = new Map(flat(en)); const err = []
for (const k of B.keys()) if (!E.has(k)) err.push('липсва в en: ' + k)
for (const k of E.keys()) if (!B.has(k)) err.push('липсва в bg: ' + k)
const par = (s) => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join()
for (const [k, v] of B) { const w = E.get(k); if (!w) continue; if (par(v) !== par(w)) err.push('различни параметри: ' + k); if (v.split('|').length !== w.split('|').length) err.push('различни форми: ' + k); if (/[а-я]/i.test(w)) err.push('кирилица в en: ' + k) }
const need = (k) => { if (!B.has(k)) err.push('използван, но липсва: ' + k) }
for (const [id, l] of Object.entries(STORY)) { const n = bg.story[id === 'end' ? 'end' : 's' + id]; if (n?.length !== l.length) err.push('разказ ' + id); l.forEach((w) => need('who.' + w)) }
for (const s of [...SHOP]) { need('shop.' + s.id); need(`shop.${s.id}_d`) } for (const s of SKINS) need('shop.' + s.id); for (const s of STAMPS) { need('stamps.' + s.id); need(`stamps.${s.id}_d`) } for (const l of LEVELS) { need('levels.n' + l.id); need(`pages.${l.id - 1}`) }
for (const m of readFileSync('src/game/levels.js', 'utf8').matchAll(/b\.sign\([^']*'(\w+)'/g)) { need('hints.' + m[1]); need(`hints.${m[1]}_t`) }
for (const d of ['src/components', 'src/pages', 'src/layouts']) for (const f of readdirSync(d)) {
  const s = readFileSync(`${d}/${f}`, 'utf8')
  for (const m of s.matchAll(/\$t\('([\w.]+)'[,)]/g)) need(m[1])
  const tpl = s.split('<script')[0].replace(/<!--[\s\S]*?-->/g, '').replaceAll("'БГ', 'Български'", '')
  if (/[а-я]/i.test(tpl)) err.push('твърд текст в ' + f + ': ' + tpl.match(/[а-я][^<"]{0,30}/i)[0])
}
console.log(err.length ? err.join('\n') : `Преводите съвпадат: ${B.size} текста на 2 езика`)
process.exit(err.length ? 1 : 0)
