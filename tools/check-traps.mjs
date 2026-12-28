// Търси капани: места, от които играчът не може нито да стигне последния фенер и кутията, нито да падне и да се върне.
import { Engine, T } from '../src/game/engine.js'
import { LEVELS } from '../src/game/levels.js'
const only = process.argv.slice(2).map(Number)
const KEYS = ['x', 'y', 'vx', 'vy', 'dir', 'ground', 'coyote', 'buffer', 'jumping', 'gliding', 'hurt']
let bad = 0
for (const def of LEVELS.filter((l) => l.id !== 10 && (!only.length || only.includes(l.id)))) {
  const e = new Engine(def.id, {}); e.bot = true; const h = e.hero
  const snap = () => { const s = { t: e.t, pj: e.prevJump, ride: h.ride ? e.movers.indexOf(h.ride) : -1 }; for (const k of KEYS) s[k] = h[k]; return s }
  const load = (s) => { e.t = s.t; e.prevJump = s.pj; for (const k of KEYS) h[k] = s[k]; e.moveRafts(); h.ride = s.ride >= 0 ? e.movers[s.ride] : null }
  const key = () => `${Math.round(h.x / 14)},${Math.round(h.y / 16)},${Math.round(h.vy / 220)},${Math.round(h.vx / 95)},${h.ground | 0}${e.prevJump | 0},${e.movers.length ? Math.floor(e.t) % 5 : 0}`
  const ids = new Map([['ok', 0]]); const rev = [[]]; const pos = [null]; const Q = []
  const node = (k) => { let i = ids.get(k); if (i === undefined) { i = rev.length; ids.set(k, i); rev.push([]); pos.push([h.x, h.y, h.ground]); Q.push([i, snap()]) } return i }
  node(key())
  while (Q.length && rev.length < 1500000) {
    const [from, s] = Q.pop()
    for (let a = 0; a < 6; a++) {
      load(s); const inp = { right: a >> 1 === 0, left: a >> 1 === 1, jump: !!(a & 1) }; let done = false
      for (let k = 0; k < 7 && !done; k++) { e.t += 1 / 60; e.moveRafts(); e.stepHero(inp); done = h.y > e.h * T + 40 || (Math.abs(e.box.x - h.x) < 34 && Math.abs(e.box.y - h.y) < 70) }
      rev[done ? 0 : node(key())].push(from)
    }
  }
  const ok = new Uint8Array(rev.length); ok[0] = 1; const st = [0]
  while (st.length) for (const f of rev[st.pop()]) if (!ok[f]) { ok[f] = 1; st.push(f) }
  const open = new Set(Q.map((q) => q[0])); const cells = {}
  for (let i = 1; i < ok.length; i++) if (!ok[i] && !open.has(i) && pos[i][2]) { const c = `${Math.floor(pos[i][0] / T)},${Math.round(pos[i][1] / T)}`; cells[c] = (cells[c] || 0) + 1 }
  const list = Object.keys(cells); if (list.length) bad++
  console.log(`Ниво ${def.id}: ${list.length ? 'КАПАН при ' + list.slice(0, 24).join('  ') : 'няма капани'} · състояния ${rev.length}${Q.length ? ' (непълно)' : ''}`)
}
process.exit(bad ? 1 : 0)
