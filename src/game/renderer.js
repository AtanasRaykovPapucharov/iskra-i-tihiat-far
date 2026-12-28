// Рисуване върху canvas. Светът започва сив; всеки запален фенер връща цветовете около себе си.
import atlasUrl from '@/assets/sprites.png'
import atlas from '@/assets/sprites.json'
import { T } from './engine.js'

const S = atlas.scale
let img = null
export const loadSprites = () => (img ||= new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = atlasUrl }))
export const atlasInfo = atlas; export const atlasSrc = atlasUrl

const SKY = [
  { sky: ['#4fb3e0', '#a9e0ea', '#fff0c9'], far: '#7cc3cf', mid: '#5aa9a5', near: '#3f8f86', sun: '#fff6cf' },
  { sky: ['#ef8f5b', '#ffc98a', '#fff0c4'], far: '#dc9c78', mid: '#b9705f', near: '#8f4f55', sun: '#fff1b8' },
  { sky: ['#221d57', '#4a3f94', '#8f74c4'], far: '#5a4ea6', mid: '#40377f', near: '#2c265f', sun: '#d8f7ff' },
  { sky: ['#232c63', '#74599f', '#f29f7c'], far: '#6b5a99', mid: '#4a447f', near: '#333363', sun: '#ffe3a8' }
]
const LW = 1400; const LH = 520
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

function layer (world, kind) {
  const c = document.createElement('canvas'); c.width = LW; c.height = LH
  const g = c.getContext('2d'); const p = SKY[world]; const r = rnd(world * 97 + { far: 5, mid: 23, near: 61 }[kind])
  g.fillStyle = p[kind]
  const n = { far: 5, mid: 4, near: 4 }[kind]
  for (let i = 0; i < n; i++) {
    const w = { far: 150, mid: 230, near: 300 }[kind] * (0.7 + r() * 0.6); const x = (i + 0.15 + r() * 0.3) * LW / n; const y = { far: 190, mid: 290, near: 400 }[kind] + r() * 70
    for (const ox of [0, -LW]) {
      const X = x + ox
      g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + w * 0.5, y - 14, X + w, y) // летящ остров
      g.quadraticCurveTo(X + w * 0.86, y + w * 0.2, X + w * 0.6, y + w * 0.3); g.quadraticCurveTo(X + w * 0.5, y + w * 0.5, X + w * 0.42, y + w * 0.28); g.quadraticCurveTo(X + w * 0.1, y + w * 0.2, X, y); g.fill()
      const k = 3 + (i % 3)
      for (let j = 0; j < k; j++) {
        const q = X + w * (0.14 + 0.72 * j / k); const s = w * (0.1 + ((j * 7 + i * 3) % 5) * 0.022)
        g.beginPath()
        if (world === 0) { g.arc(q + s * 0.5, y - s * 1.1, s * 0.62, 0, 7); g.rect(q + s * 0.4, y - s * 0.8, s * 0.2, s) } else if (world === 1) { g.rect(q, y - s * 1.5, s, s * 1.6); g.moveTo(q - s * 0.15, y - s * 1.5); g.lineTo(q + s / 2, y - s * 2.3); g.lineTo(q + s * 1.15, y - s * 1.5) } else if (world === 2) { g.moveTo(q, y + 4); g.lineTo(q + s * 0.2, y - s * 1.5); g.lineTo(q + s * 0.5, y - s * 2.1); g.lineTo(q + s * 0.9, y - s * 1.1); g.lineTo(q + s, y + 4) } else { g.rect(q + s * 0.3, y - s * 1.2, s * 0.4, s * 1.3); g.moveTo(q, y - s * 1.2); g.arc(q + s / 2, y - s * 1.2, s * 0.5, Math.PI, 0) }
        g.fill()
      }
    }
  }
  return c
}

export class Renderer {
  constructor (canvas, image, engine, skin = 'coral') {
    this.c = canvas; this.g = canvas.getContext('2d'); this.img = image; this.e = engine; this.skin = 'hero_' + skin
    this.fog = document.createElement('canvas'); this.fg = this.fog.getContext('2d')
    this.layers = { far: layer(engine.level.world, 'far'), mid: layer(engine.level.world, 'mid'), near: layer(engine.level.world, 'near') }
    this.cam = { x: engine.hero.x, y: engine.hero.y }
    this.reduced = matchMedia?.('(prefers-reduced-motion: reduce)').matches
    this.resize()
    this.snap = true
  }

  resize () {
    const r = this.c.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (!r.width || !r.height) return
    this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr)
    this.vh = 448; this.k = this.c.height / this.vh; this.vw = this.c.width / this.k
    const min = this.e.level.boss ? 620 : 430
    if (this.vw < min) { this.vw = min; this.k = this.c.width / min; this.vh = this.c.height / this.k }
    this.fog.width = Math.ceil(this.vw / 3); this.fog.height = Math.ceil(this.vh / 3)
  }

  spr (name, f, x, y, flip = false, sy = 1, alpha = 1) { // x,y = среда на долния ръб
    const s = atlas.sprites[name]; const [sx, syy] = s.f[f % s.f.length]; const g = this.g
    g.save(); g.translate(x, y); g.scale(flip ? -1 : 1, sy); if (alpha < 1) g.globalAlpha = alpha
    g.drawImage(this.img, sx * S, syy * S, s.w * S, s.h * S, -s.w / 2, -s.h, s.w, s.h); g.restore()
  }

  tile (name, f, x, y) {
    const s = atlas.sprites[name]; const [sx, sy] = s.f[f]
    this.g.drawImage(this.img, sx * S, sy * S, s.w * S, s.h * S, x, y, s.w, s.h)
  }

  block (name, f, x, y) { // земя: леко застъпване, за да няма шевове между плочките
    const s = atlas.sprites[name]; const [sx, sy] = s.f[f]
    const l = f & 8 ? 0.6 : 0; const r = f & 2 ? 0.6 : 0; const u = f & 1 ? 0.6 : 0; const d = f & 4 ? 0.6 : 0
    this.g.drawImage(this.img, sx * S + (l ? 1 : 0), sy * S + (u ? 1 : 0), s.w * S - (l ? 1 : 0) - (r ? 1 : 0), s.h * S - (u ? 1 : 0) - (d ? 1 : 0), x - l, y - u, s.w + l + r, s.h + u + d)
  }

  draw (dt) {
    const { g, e, cam, vw, vh } = this; const L = e.level; const t = e.t; const h = e.hero
    const W = L.w * T; const H = L.h * T
    const tx = Math.max(vw / 2, Math.min(W - vw / 2, this.demo ? h.x - vw * (vw > 620 ? 0.2 : 0) : h.x + h.dir * 46)); const ty = Math.max(vh / 2, Math.min(this.demo && vw <= 620 ? 9999 : Math.max(vh / 2, H - vh / 2), h.y - 50))
    const q = this.snap ? 1 : Math.min(1, dt * 5.5); this.snap = false
    cam.x += ((W < vw ? W / 2 : tx) - cam.x) * q; cam.y += ((H < vh ? H - vh / 2 : ty) - cam.y) * Math.min(1, q * 1.1)
    let ox = Math.round((cam.x - vw / 2) * 2) / 2; let oy = Math.round((cam.y - vh / 2) * 2) / 2
    if (e.shake > 0 && !this.reduced) { ox += (Math.random() - 0.5) * 7; oy += (Math.random() - 0.5) * 7 }
    g.setTransform(this.k, 0, 0, this.k, 0, 0)
    // небе и далечни острови
    const p = SKY[L.world]; const gr = g.createLinearGradient(0, 0, 0, vh); p.sky.forEach((c, i) => gr.addColorStop(i / 2, c)); g.fillStyle = gr; g.fillRect(0, 0, vw, vh)
    g.fillStyle = p.sun; g.globalAlpha = 0.9; g.beginPath(); g.arc(vw * 0.76 - ox * 0.02, 92, 38, 0, 7); g.fill(); g.globalAlpha = 0.25; g.beginPath(); g.arc(vw * 0.76 - ox * 0.02, 92, 62, 0, 7); g.fill(); g.globalAlpha = 1
    if (L.world >= 2) { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t + i)); g.fillRect((i * 173.3) % vw, (i * 61.7) % (vh * 0.6), 2, 2) } g.globalAlpha = 1 }
    for (const [k, f, fy] of [['far', 0.12, 0.05], ['mid', 0.28, 0.1], ['near', 0.46, 0.16]]) {
      const y = vh - 448 + 20 - Math.max(-60, (oy - (H - vh)) * fy) * (H > 500 ? 0.6 : 1)
      for (let x = -((ox * f) % LW) - (ox < 0 ? LW : 0); x < vw; x += LW) g.drawImage(this.layers[k], x, y)
      if (k !== 'near') { g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 5; i++) { const x = ((i * 331 + t * (6 + i) - ox * f * 1.2) % (vw + 260) + vw + 260) % (vw + 260) - 130; const cy = (k === 'far' ? 60 : 200) + (i * 67) % 130; for (const [a, b, r] of [[0, 0, 26], [28, -10, 32], [60, 0, 24]]) { g.beginPath(); g.ellipse(x + a, cy + b, r * 1.3, r * 0.62, 0, 0, 7); g.fill() } } }
    }
    g.save(); g.translate(-ox, -oy)
    const inView = (x, m = 90) => x > ox - m && x < ox + vw + m
    // вятър
    for (const w of e.winds) {
      if (w.x + w.w < ox || w.x > ox + vw) continue
      const wg = g.createLinearGradient(w.x, 0, w.x + w.w, 0); wg.addColorStop(0, 'rgba(255,255,255,0)'); wg.addColorStop(0.5, 'rgba(255,255,255,.3)'); wg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = wg; g.fillRect(w.x, w.y, w.w, w.h)
    }
    for (const d of L.decos) if (inView(d.x)) this.spr('deco', d.i, d.x, d.y + 2)
    // плочки
    const x0 = Math.max(0, Math.floor(ox / T)); const x1 = Math.min(L.w - 1, Math.floor((ox + vw) / T)); const y0 = Math.max(0, Math.floor(oy / T)); const y1 = Math.min(L.h - 1, Math.floor((oy + vh) / T))
    const at = (x, y) => (y >= L.h ? 1 : x < 0 || x >= L.w || y < 0 ? 0 : L.grid[y * L.w + x])
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = at(x, y)
      if (v === 1) this.block('tile' + L.world, (at(x, y - 1) === 1 ? 1 : 0) | (at(x + 1, y) === 1 ? 2 : 0) | (at(x, y + 1) === 1 ? 4 : 0) | (at(x - 1, y) === 1 ? 8 : 0), x * T, y * T)
      else if (v === 2) this.tile('cloudplat', at(x - 1, y) !== 2 ? 0 : at(x + 1, y) !== 2 ? 2 : 1, x * T, y * T - 3)
    }
    if (!this.demo) for (const s of L.signs) if (inView(s.x)) this.spr('sign', 0, s.x, s.y + 1)
    g.restore()
    this.drawFog(ox, oy)
    g.save(); g.translate(-ox, -oy)
    // всичко, с което се играе, е винаги цветно
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4; g.lineCap = 'round'
    for (const w of e.winds) if (w.x + w.w > ox && w.x < ox + vw) for (let i = 0; i < w.w / 11; i++) { const y = w.y + w.h - ((t * 190 + i * 83) % w.h); const x = w.x + 10 + (i * 37) % (w.w - 20); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 14, x, y - 28); g.stroke() }
    for (const l of e.lamps) if (inView(l.x)) this.spr('lamp', l.on ? 1 : 0, l.x, l.y + 2)
    if (!L.boss) { if (inView(e.box.x)) this.spr('mailbox', e.box.open ? 1 + (Math.floor(t * 4) % 2) : 0, e.box.x, e.box.y + 3) }
    for (const s of L.thorns) if (inView(s.x)) this.spr('thorn', L.world, s.x + 16, s.y + 2)
    for (const s of e.springs) if (inView(s.x)) this.spr('spring', s.t < 0.12 ? 1 : s.t < 0.3 ? 2 : 0, s.x, s.y + 2)
    for (const c of e.crumbles) if (c.state < 2 && inView(c.x)) this.tile('crumble', c.state, c.x + (c.state ? Math.sin(t * 60) * 1.5 : 0), c.y)
    for (const m of e.movers) if (inView(m.x, 130)) this.tile('raft', Math.floor(t * 9) % 2, m.x, m.y - 2)
    for (const b of e.beads) if (!b.got && inView(b.x)) this.spr('bead', Math.floor(t * 8 + b.x / 40) % 6, b.x, b.y + 12 + Math.sin(t * 3 + b.x) * 2)
    for (const b of e.pages) if (!b.got && inView(b.x)) this.spr('page', Math.floor(t * 3) % 2, b.x, b.y + 16 + Math.sin(t * 2.4) * 4)
    for (const b of e.hearts) if (!b.got && inView(b.x)) this.spr('heart', Math.floor(t * 3) % 2, b.x, b.y + 13)
    for (const n of e.enemies) {
      if (!inView(n.x)) continue
      const f = n.kind === 'puff' ? Math.floor(n.t * 7) % 4 : n.kind === 'moth' ? Math.floor(n.t * 10) % 4 : n.ground ? (n.t > 1.05 ? 1 : 0) : 2
      this.spr(n.kind + (n.lit ? '_lit' : ''), f, n.x, n.y + 2, n.dir < 0)
      if (n.lit) { g.fillStyle = 'rgba(255,214,92,.22)'; g.beginPath(); g.arc(n.x, n.y - 16, 30, 0, 7); g.fill() }
    }
    const b = e.boss
    if (b && !b.dead) this.spr(b.hurt > 0 ? 'hush_hurt' : 'hush', b.hurt > 0 ? 0 : Math.floor(t * 5) % 4, b.x + (b.hurt > 0 ? Math.sin(t * 70) * 3 : 0), b.y + 74, h.x < b.x)
    if (e.keeper) this.spr('keeper', Math.floor(t * 2.4) % 2, e.keeper.x, e.keeper.y + 2, h.x < e.keeper.x)
    for (const o of e.balls) this.spr('fogball', Math.floor(t * 8) % 2, o.x, o.y + 14)
    // Пип и Искра
    const won = e.state === 'won'
    this.spr('pip', Math.floor(t * 18) % 4, e.pip.x, e.pip.y + 16, h.dir < 0)
    if (e.state !== 'respawn' && !(h.hurt > 0 && Math.floor(t * 14) % 2 && !won)) {
      let f = Math.floor(t * 4.5) % 16 > 14 ? 3 : Math.floor(t * 4) % 3
      if (won && h.ground) f = 17 + Math.floor(t * 5) % 2
      else if (h.hurt > 1.1) f = 16
      else if (h.gliding) f = 14 + Math.floor(t * 8) % 2
      else if (!h.ground) f = h.vy < 40 ? 12 : 13
      else if (Math.abs(h.vx) > 24) f = 4 + Math.floor(h.walk / 13) % 8
      this.spr(this.skin, f, h.x, h.y + 3, h.dir < 0)
    }
    for (const o of e.orbs) this.spr('orb', Math.floor(t * 16) % 2, o.x, o.y + 12)
    for (const f of e.fx) { g.globalAlpha = f.life / f.max; g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill() }
    g.globalAlpha = 1
    // стрелка към най-близкия незапален фенер или кутията
    if (!L.boss && !this.demo && e.state === 'play') {
      const goal = e.lamps.filter((l) => !l.on).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] || e.box; const gx = goal.x - ox; const gy = goal.y - 40 - oy
      if (gx < 0 || gx > vw || gy < 0 || gy > vh) { const a = Math.atan2(gy - vh / 2, gx - vw / 2); const X = ox + Math.max(24, Math.min(vw - 24, gx)); const Y = oy + Math.max(76, Math.min(vh - 30, gy)); g.save(); g.translate(X, Y); g.rotate(a); g.scale(1 + Math.sin(t * 5) * 0.08, 1); g.fillStyle = '#ffc93f'; g.strokeStyle = '#23303d'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-8, -11); g.lineTo(-3, 0); g.lineTo(-8, 11); g.closePath(); g.fill(); g.stroke(); g.restore() }
    }
    g.restore()
  }

  drawFog (ox, oy) {
    const { fg, g, e, vw, vh } = this
    if (e.lamps.every((l) => l.on && l.r > 760)) { this.clear = Math.min(1, (this.clear || 0) + 0.02); if (this.clear >= 1) return }
    fg.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0); fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, vw + 3, vh + 3)
    fg.fillStyle = '#8f98a3'; fg.fillRect(0, 0, vw + 3, vh + 3); fg.globalCompositeOperation = 'destination-out'
    const hole = (x, y, r) => { if (r < 2) return; const q = fg.createRadialGradient(x, y, r * 0.62, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = q; fg.beginPath(); fg.arc(x, y, r, 0, 7); fg.fill() }
    for (const l of e.lamps) if (l.on) hole(l.x - ox, l.y - 50 - oy, l.r)
    hole(e.pip.x - ox, e.pip.y - oy, 104 + Math.sin(e.t * 3) * 5)
    g.save(); g.globalAlpha = 0.95 * (1 - (this.clear || 0)); g.globalCompositeOperation = 'saturation'; g.drawImage(this.fog, 0, 0, vw + 3, vh + 3)
    g.globalAlpha = 0.24 * (1 - (this.clear || 0)); g.globalCompositeOperation = 'source-over'; g.drawImage(this.fog, 0, 0, vw + 3, vh + 3); g.restore()
  }
}
