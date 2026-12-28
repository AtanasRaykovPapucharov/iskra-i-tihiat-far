// Бот: обхожда всяко ниво с истинската физика и доказва, че всичко е достижимо.
import { Engine, T } from '../src/game/engine.js'
import { LEVELS } from '../src/game/levels.js'
const only = process.argv[2] && +process.argv[2]
const KEYS = ['x', 'y', 'vx', 'vy', 'dir', 'ground', 'coyote', 'buffer', 'jumping', 'gliding', 'hurt']
let bad = 0
for (const def of LEVELS) {
  if (only && def.id !== only) continue
  const e = new Engine(def.id, {}); e.bot = true
  const h = e.hero
  const items = [...e.beads.map((o, i) => ({ n: 'светлинка' + i, o, r: 26 })), ...e.pages.map((o) => ({ n: 'страница', o, r: 30 })), ...e.hearts.map((o) => ({ n: 'сърце', o, r: 28 })), ...e.lamps.map((o, i) => ({ n: 'фенер' + (i + 1), o, lamp: 1 })), { n: 'кутия', o: e.box, box: 1 }]
  if (def.id === 10) items.splice(items.findIndex((i) => i.lamp), 99)
  const left = new Set(items)
  const seen = new Set()
  const snap = () => { const s = { t: e.t, pj: e.prevJump, ride: h.ride ? e.movers.indexOf(h.ride) : -1 }; for (const k of KEYS) s[k] = h[k]; return s }
  const load = (s) => { e.t = s.t; e.prevJump = s.pj; for (const k of KEYS) h[k] = s[k]; e.moveRafts(); h.ride = s.ride >= 0 ? e.movers[s.ride] : null }
  const period = e.movers.length ? 5 : 1
  const key = () => `${Math.round(h.x / 14)},${Math.round(h.y / 14)},${Math.round(h.vy / 170)},${Math.sign(h.vx) | 0},${h.ground | 0}${e.prevJump | 0},${period > 1 ? Math.floor(e.t * 1.3) % 13 : 0}`
  const Q = [snap()]; let n = 0
  while (Q.length && left.size && n < 900000) {
    const s = Q.pop(); n++
    for (const a of [4, 5, 0, 1, 2, 3]) { // последното в стека се проверява първо
      load(s)
      const inp = { right: a >> 1 === 0, left: a >> 1 === 1, jump: !!(a & 1) }
      let dead = false
      for (let k = 0; k < 7; k++) {
        e.t += 1 / 60; e.moveRafts(); e.stepHero(inp)
        if (h.y > e.h * T + 40 || e.level.thorns.some((q) => h.x + 7 > q.x + 4 && h.x - 7 < q.x + 28 && h.y > q.y - 14 && h.y - 42 < q.y)) { dead = true; break }
        for (const it of left) if (it.lamp ? Math.abs(it.o.x - h.x) < 26 && h.y <= it.o.y + 6 && h.y > it.o.y - 300 : it.box ? Math.abs(it.o.x - h.x) < 34 && Math.abs(it.o.y - h.y) < 70 : Math.hypot(it.o.x - h.x, it.o.y - h.y + 22) < it.r) left.delete(it)
      }
      if (dead) continue
      const k = key(); if (seen.has(k)) continue
      seen.add(k); Q.push(snap())
    }
  }
  // предмети вътре в стена?
  const stuck = items.filter((i) => !i.lamp && !i.box && e.solid(Math.floor(i.o.x / T), Math.floor(i.o.y / T))).map((i) => i.n)
  if (left.size || stuck.length) bad++
  console.log(`Ниво ${def.id} „${def.name}“: ${left.size ? 'НЕДОСТИЖИМО ' + [...left].map((i) => `${i.n}@${(i.o.x / T).toFixed(1)},${(i.o.y / T).toFixed(1)}`).join(' ') : 'всичко е достижимо'} · предмети ${items.length} · състояния ${seen.size}${stuck.length ? ' · В СТЕНА ' + stuck : ''}`)
}
process.exit(bad ? 1 : 0)
