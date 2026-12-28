// Чиста симулация без DOM: физика, врагове, предмети. Рисуването е в renderer.js.
import { buildLevel } from './levels.js'

export const T = 32
export const DT = 1 / 60
const G = 1700
const RUN = 190
const JUMP = 560
const GLIDE = 105
const HW = 10 // половин ширина на героя
const HH = 42 // височина
export const SPRITE = { puff: [15, 26], hop: [15, 34], moth: [16, 24] }

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy

export class Engine {
  constructor (levelId, opts = {}) {
    this.level = buildLevel(levelId)
    this.on = opts.on || (() => {})
    this.up = { hearts: 0, magnet: 0, light: 0, ...opts.upgrades }
    this.maxHearts = 3 + this.up.hearts
    const L = this.level
    this.grid = L.grid; this.w = L.w; this.h = L.h
    this.t = 0
    this.movers = L.rafts.map((r) => ({ ...r, x: r.x0, y: r.y0, px: r.x0, py: r.y0 }))
    this.crumbles = L.crumbles.map((c) => ({ ...c, state: 0, timer: 0 }))
    this.springs = L.springs.map((s) => ({ ...s, t: 1 }))
    this.winds = L.winds
    this.lamps = L.lamps.map((l) => ({ ...l, on: false, r: 0 }))
    this.beads = L.beads.map((b) => ({ ...b }))
    this.pages = L.pages.map((p) => ({ ...p }))
    this.hearts = L.hearts.map((p) => ({ ...p }))
    this.enemies = L.enemies.map((e) => ({ ...e, x0: e.x, y0: e.y, vx: e.kind === 'puff' ? -34 : 0, vy: 0, lit: false, t: Math.random() * 3, dir: -1, ground: true }))
    this.box = { ...L.box, open: false }
    this.boss = L.boss ? { x: L.boss.x, y: L.boss.y, x0: L.boss.x, y0: L.boss.y, phase: 0, hp: 5, t: 0, shoot: 2, hurt: 0, dead: false, puffs: 0 } : null
    this.orbs = []; this.balls = []; this.fx = []
    this.hero = { x: L.start.x, y: L.start.y, vx: 0, vy: 0, dir: 1, ground: false, coyote: 0, buffer: 0, jumping: false, gliding: false, hurt: 0, cool: 0, ride: null, cast: 0, walk: 0 }
    this.spawn = { ...L.start }
    this.pip = { x: L.start.x - 30, y: L.start.y - 50 }
    this.life = this.maxHearts
    this.stats = { beads: 0, total: this.beads.length, hits: 0, lit: 0, page: false, time: 0, faints: 0 }
    this.state = 'play' // play | won | respawn
    this.stateT = 0; this.shake = 0; this.prevJump = false; this.sign = null
  }

  solid (cx, cy) {
    if (cx < 0 || cx >= this.w) return true
    if (cy < 0 || cy >= this.h) return false
    return this.grid[cy * this.w + cx] === 1
  }

  hitsSolid (x, y, hw = HW, hh = HH) {
    const x0 = Math.floor((x - hw) / T); const x1 = Math.floor((x + hw - 0.01) / T)
    const y0 = Math.floor((y - hh) / T); const y1 = Math.floor((y - 0.01) / T)
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (this.solid(i, j)) return true
    return false
  }

  // Еднопосочни площадки: облаци, салове, ронливи камъни
  platformAt (x, y0, y1, hw = HW) {
    let best = null
    const c0 = Math.floor((x - hw) / T); const c1 = Math.floor((x + hw - 0.01) / T)
    for (let j = Math.floor(y0 / T); j <= Math.floor(y1 / T); j++) {
      const top = j * T
      if (j < 0 || j >= this.h || top < y0 - 0.5 || top > y1) continue
      for (let i = Math.max(0, c0); i <= Math.min(this.w - 1, c1); i++) if (this.grid[j * this.w + i] === 2 && (!best || top < best.top)) best = { top }
    }
    for (const c of this.crumbles) if (c.state < 2 && x + hw > c.x && x - hw < c.x + T && c.y >= y0 - 0.5 && c.y <= y1 && (!best || c.y < best.top)) best = { top: c.y, crumble: c }
    return best
  }

  moveRafts () {
    for (const m of this.movers) {
      m.px = m.x; m.py = m.y
      const k = 0.5 - 0.5 * Math.cos((this.t / m.T + (m.ph || 0)) * Math.PI * 2)
      m.x = m.x0 + m.dx * k; m.y = m.y0 + m.dy * k
    }
  }

  stepHero (inp) {
    const h = this.hero
    const dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
    const stun = h.hurt > 1.15
    if (dx && !stun) h.dir = dx
    const acc = h.ground ? 1500 : 1150
    const target = stun ? h.vx : dx * RUN
    h.vx += clamp(target - h.vx, -acc * DT, acc * DT)
    h.coyote = h.ground ? 0.1 : h.coyote - DT
    h.buffer = inp.jump && !this.prevJump ? 0.13 : h.buffer - DT
    this.prevJump = inp.jump
    if (h.ride) { const m = h.ride; const nx = h.x + m.x - m.px; if (!this.hitsSolid(nx, h.y)) h.x = nx; h.y = m.y }
    if (h.buffer > 0 && h.coyote > 0 && !stun) {
      h.vy = -JUMP; h.jumping = true; h.ground = false; h.ride = null; h.buffer = 0; h.coyote = 0
      this.on('jump')
    }
    if (h.jumping && !inp.jump && h.vy < -200) { h.vy = -200; h.jumping = false }
    const wind = this.winds.some((w) => h.x > w.x && h.x < w.x + w.w && h.y > w.y && h.y - HH < w.y + w.h)
    const wasGlide = h.gliding
    h.gliding = false
    if (h.ride) h.vy = 0
    else {
      h.vy += G * DT
      if (inp.jump && !stun && !h.ground && h.coyote <= 0) {
        if (wind && h.vy > -230) { h.vy = Math.max(-230, h.vy - G * DT - 1100 * DT); h.gliding = true } else if (h.vy > GLIDE) { h.vy = GLIDE; h.gliding = true }
      }
      h.vy = Math.min(h.vy, 620)
    }
    if (h.gliding && !wasGlide) this.on('glide')
    // хоризонтално
    let nx = clamp(h.x + h.vx * DT, HW, this.w * T - HW)
    if (this.hitsSolid(nx, h.y - 0.02)) {
      nx = h.vx > 0 ? Math.floor((nx + HW) / T) * T - HW - 0.01 : Math.floor((nx - HW) / T) * T + T + HW + 0.01
      if (this.hitsSolid(nx, h.y - 0.02)) nx = h.x
      h.vx = 0
    }
    h.x = nx
    // вертикално
    const wasGround = h.ground; const fall = h.vy
    const ny = h.y + h.vy * DT + (h.ride ? 0 : 0)
    h.ground = false
    if (h.vy < 0) {
      if (this.hitsSolid(h.x, ny)) { h.y = Math.floor((ny - HH) / T) * T + T + HH + 0.01; h.vy = 0 } else h.y = ny
      h.ride = null
    } else {
      const ride = this.movers.find((m) => h.x + HW > m.x && h.x - HW < m.x + 96 && h.y <= Math.max(m.y, m.py) + 3 && ny >= Math.min(m.y, m.py) - (h.ride === m ? 4 : 0))
      const p = this.platformAt(h.x, h.y, ny + 0.5)
      const y2 = this.hitsSolid(h.x, ny + 0.5) ? Math.floor((ny + 0.5) / T) * T : null
      h.ride = null
      if (y2 !== null && y2 >= h.y - 14) { h.y = y2; h.ground = true; h.vy = 0 } else if (p) {
        h.y = p.top; h.ground = true; h.vy = 0
        if (p.crumble && p.crumble.state === 0 && !this.bot) { p.crumble.state = 1; p.crumble.timer = 0.55; this.on('crumble') }
      } else if (ride) { h.ride = ride; h.y = ride.y; h.ground = true; h.vy = 0 } else h.y = ny
    }
    if (h.ground) {
      h.jumping = false
      if (!wasGround && fall > 260) { this.on('land'); this.puffFx(h.x, h.y, 5, '#ffffff') }
      h.walk += Math.abs(h.vx) * DT
    }
    for (const s of this.springs) {
      s.t += DT
      if (h.vy >= 0 && Math.abs(h.x - s.x) < 24 && h.y > s.y - 26 && h.y <= s.y + 2 && (!wasGround || Math.abs(h.x - s.x) < 14)) {
        h.y = s.y - 26; h.vy = -900; h.ground = false; h.ride = null; h.jumping = false; s.t = 0; h.coyote = 0
        this.on('spring')
      }
    }
  }

  step (inp) {
    this.t += DT
    const h = this.hero
    this.moveRafts()
    for (const l of this.lamps) if (l.on) l.r = Math.min(l.r + DT * (620 - l.r * 0.55), 900)
    this.shake = Math.max(0, this.shake - DT)
    this.stepFx()
    if (this.state === 'respawn') {
      this.stateT -= DT
      if (this.stateT <= 0) {
        Object.assign(h, { x: this.spawn.x, y: this.spawn.y, vx: 0, vy: 0, hurt: 1, ground: false, ride: null })
        this.state = 'play'
        if (this.life <= 0) { this.life = this.maxHearts; this.stats.faints++; this.on('hud') }
        this.balls = []
      }
      return
    }
    if (this.state === 'won') {
      this.stateT += DT
      this.stepHero({}); this.stepPip()
      if (this.stateT > 1.9 && !this.sent) { this.sent = true; this.on('win', { ...this.stats }) }
      return
    }
    this.stats.time += DT
    h.hurt = Math.max(0, h.hurt - DT); h.cool -= DT; h.cast = Math.max(0, h.cast - DT)
    this.stepHero(inp)
    if (inp.fire && h.cool <= 0) this.fire()
    this.stepPip()
    for (const c of this.crumbles) {
      if (!c.state) continue
      c.timer -= DT
      if (c.timer <= 0) { if (c.state === 1) { c.state = 2; c.timer = 2.4; this.puffFx(c.x + 16, c.y + 10, 6, '#d9bfa4') } else if (!(Math.abs(h.x - c.x - 16) < 28 && h.y > c.y && h.y - HH < c.y + 20)) c.state = 0 }
    }
    this.stepItems()
    this.stepEnemies()
    this.stepOrbs()
    if (this.boss) this.stepBoss()
    for (const s of this.level.thorns) if (h.x + 7 > s.x + 4 && h.x - 7 < s.x + 28 && h.y > s.y - 14 && h.y - HH < s.y) { this.damage(h.x < s.x + 16 ? -1 : 1); break }
    if (h.y > this.h * T + 70) this.fallOut()
    const sign = this.level.signs.find((s) => near(s, h, 70, 90))?.key || null
    if (sign !== this.sign) { this.sign = sign; this.on('sign', sign) }
  }

  stepPip () {
    const h = this.hero; const p = this.pip
    const tx = h.x - h.dir * (h.cast > 0 ? -26 : 30); const ty = h.y - 52 + Math.sin(this.t * 2.6) * 5
    p.x += (tx - p.x) * 0.11; p.y += (ty - p.y) * 0.11
  }

  fire () {
    const h = this.hero
    h.cool = 0.42 - this.up.light * 0.07; h.cast = 0.22
    let tg = null; let bd = 330 + this.up.light * 60
    const cand = this.enemies.filter((e) => !e.lit).map((e) => ({ x: e.x, y: e.y - 16 }))
    if (this.boss && !this.boss.dead) cand.push({ x: this.boss.x, y: this.boss.y })
    for (const e of cand) {
      const dx = (e.x - h.x) * h.dir; const dy = e.y - (h.y - 24); const d = Math.hypot(dx, dy)
      if (dx > -10 && d < bd && Math.abs(dy) < Math.max(60, dx * 1.7)) { bd = d; tg = e }
    }
    const a = tg ? Math.atan2(tg.y - h.y + 24, tg.x - h.x) : h.dir > 0 ? 0 : Math.PI
    this.orbs.push({ x: h.x + h.dir * 14, y: h.y - 24, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, life: 0.62 + this.up.light * 0.14 })
    this.on('fire')
  }

  stepOrbs () {
    this.orbs = this.orbs.filter((o) => {
      o.x += o.vx * DT; o.y += o.vy * DT; o.life -= DT
      if (Math.random() < 0.5) this.fx.push({ x: o.x, y: o.y, vx: 0, vy: 10, life: 0.3, max: 0.3, r: 3, c: '#ffe27a' })
      if (this.solid(Math.floor(o.x / T), Math.floor(o.y / T))) { this.puffFx(o.x, o.y, 5, '#ffe27a'); return false }
      for (const e of this.enemies) if (!e.lit && Math.abs(e.x - o.x) < 26 && Math.abs(e.y - 16 - o.y) < 26) { this.light(e); return false }
      const b = this.boss
      if (b && !b.dead && b.hurt <= 0 && Math.abs(b.x - o.x) < 56 && Math.abs(b.y - o.y) < 60) { this.hitBoss(); return false }
      return o.life > 0
    })
    const h = this.hero
    this.balls = this.balls.filter((o) => {
      o.x += o.vx * DT; o.y += o.vy * DT; o.life -= DT
      for (const p of this.orbs) if (Math.hypot(p.x - o.x, p.y - o.y) < 22) { p.life = 0; this.puffFx(o.x, o.y, 6, '#c4c9de'); return false }
      if (Math.abs(h.x - o.x) < 18 && Math.abs(h.y - 21 - o.y) < 28) { this.damage(o.vx > 0 ? 1 : -1); return false }
      if (this.solid(Math.floor(o.x / T), Math.floor(o.y / T))) { this.puffFx(o.x, o.y, 5, '#9aa2c0'); return false }
      return o.life > 0
    })
  }

  light (e) {
    e.lit = true; e.vy = -220
    this.stats.lit++; this.stats.beads += 2
    this.puffFx(e.x, e.y - 16, 14, '#ffd257'); this.on('lit', e.kind); this.on('hud')
  }

  stepItems () {
    const h = this.hero; const cx = h.x; const cy = h.y - 22
    const mag = 26 + this.up.magnet * 44
    for (const b of this.beads) {
      if (b.got) continue
      const d = Math.hypot(b.x - cx, b.y - cy)
      if (d < mag && this.up.magnet) { b.x += (cx - b.x) * 0.16; b.y += (cy - b.y) * 0.16 }
      if (d < 27) { b.got = true; this.stats.beads++; this.stats.found = (this.stats.found || 0) + 1; this.puffFx(b.x, b.y, 4, '#ffe27a'); this.on('bead'); this.on('hud') }
    }
    for (const p of this.pages) if (!p.got && Math.hypot(p.x - cx, p.y - cy) < 32) { p.got = true; this.stats.page = true; this.puffFx(p.x, p.y, 16, '#8ce3d6'); this.on('page'); this.on('hud') }
    for (const p of this.hearts) if (!p.got && this.life < this.maxHearts && Math.hypot(p.x - cx, p.y - cy) < 30) { p.got = true; this.life++; this.puffFx(p.x, p.y, 10, '#f0546a'); this.on('heart'); this.on('hud') }
    if (!this.boss) {
      for (const l of this.lamps) if (!l.on && Math.abs(l.x - h.x) < 26 && h.y <= l.y + 6 && h.y > l.y - 300) this.lightLamp(l)
      const b = this.box
      if (b.open && Math.abs(b.x - h.x) < 34 && Math.abs(b.y - h.y) < 70) this.win()
    }
  }

  lightLamp (l) {
    if (!this.boss) for (const q of this.lamps) { if (q === l) break; q.on = true } // пропуснат по-ранен фенер се пали сам, за да няма задънен край
    l.on = true; this.spawn = { x: l.x, y: l.y }
    const n = this.lamps.filter((q) => q.on).length
    this.puffFx(l.x, l.y - 58, 22, '#ffd257')
    this.on('lamp', n); this.on('hud')
    if (n === this.lamps.length && !this.boss) { this.box.open = true; this.puffFx(this.box.x, this.box.y - 50, 20, '#8ce3d6'); this.on('open') }
  }

  win () { this.state = 'won'; this.stateT = 0; this.stats.left = this.life; this.hero.dir = 1; this.puffFx(this.box.x, this.box.y - 60, 40, '#ffd257'); this.on('mail') }

  stepEnemies () {
    const h = this.hero
    for (const e of this.enemies) {
      e.t += DT
      const [hw, hh] = SPRITE[e.kind]
      if (e.kind === 'moth') {
        e.x = e.x0 + Math.sin(e.t * (e.sp || 1)) * e.rx; e.y = e.y0 + Math.sin(e.t * 1.9) * e.ry
        e.dir = Math.cos(e.t * (e.sp || 1)) > 0 ? 1 : -1
      } else {
        if (e.kind === 'puff') {
          const nx = e.x + e.vx * DT; const foot = Math.floor((e.y + 4) / T); const cx = Math.floor((nx + Math.sign(e.vx) * hw) / T)
          const floor = this.solid(cx, foot) || (foot >= 0 && foot < this.h && this.grid[foot * this.w + cx] === 2)
          if (e.ground && (!floor || cx < 0 || cx >= this.w || this.hitsSolid(nx, e.y - 1, hw, 20))) e.vx = -e.vx
          else e.x = nx
        } else if (e.ground && e.t > (e.lit ? 1.6 : 1.3)) {
          e.t = 0; e.vy = -430; e.ground = false; e.dir = h.x > e.x ? 1 : -1
          const d = Math.abs(h.x - e.x) < 220 && !e.lit ? e.dir : (e.x > e.x0 ? -1 : 1)
          e.vx = clamp(e.x + d * 48, e.x0 - e.rx, e.x0 + e.rx) - e.x
        } else if (!e.ground) { const nx = e.x + e.vx * 1.8 * DT; if (!this.hitsSolid(nx, e.y - 2, hw, 24)) e.x = nx }
        e.vy += 1300 * DT
        const ny = e.y + e.vy * DT
        const p = e.vy >= 0 ? this.platformAt(e.x, e.y, ny + 0.5, hw) : null
        if (e.vy >= 0 && this.hitsSolid(e.x, ny + 0.5, hw - 2, 10)) { e.y = Math.floor((ny + 0.5) / T) * T; e.vy = 0; e.ground = true } else if (p) { e.y = p.top; e.vy = 0; e.ground = true } else { e.y = ny; e.ground = false }
        if (e.kind === 'puff') e.dir = e.vx > 0 ? 1 : -1
      }
      if (e.lit) continue
      if (Math.abs(e.x - h.x) < hw + 9 && h.y > e.y - hh && h.y - HH < e.y) {
        if (h.vy > 60 && h.y < e.y - hh * 0.35) { h.vy = this.prevJump ? -500 : -340; h.jumping = false; h.ground = false; this.light(e); this.on('stomp') } else this.damage(h.x < e.x ? -1 : 1)
      }
    }
    if (this.boss) this.enemies = this.enemies.filter((e) => !(e.lit && e.t > 6 && e.summoned))
  }

  stepBoss () {
    const b = this.boss; const h = this.hero
    b.t += DT; b.hurt = Math.max(0, b.hurt - DT)
    if (b.dead) return
    const sp = 0.55 + b.phase * 0.16
    const swoop = b.phase > 0 ? Math.max(0, Math.sin(b.t * 0.7)) ** 6 * 88 : 0
    b.x = b.x0 + Math.sin(b.t * sp) * 330; b.y = b.y0 + Math.sin(b.t * 1.7) * 26 + swoop
    b.shoot -= DT
    if (b.shoot <= 0 && b.hurt <= 0) {
      b.shoot = 2.3 - b.phase * 0.35
      const a = Math.atan2(h.y - 24 - b.y, h.x - b.x); const n = b.phase === 2 ? [-0.24, 0.24] : [0]
      for (const k of n) this.balls.push({ x: b.x, y: b.y + 30, vx: Math.cos(a + k) * 170, vy: Math.sin(a + k) * 170, life: 4 })
      this.on('ball')
      if (++b.puffs % 4 === 0 && this.enemies.filter((e) => !e.lit).length < 2) this.enemies.push({ kind: 'puff', x: b.x, y: b.y + 40, x0: b.x, y0: b.y, vx: h.x > b.x ? 40 : -40, vy: 0, t: 0, dir: 1, lit: false, ground: false, summoned: true })
    }
    if (Math.abs(b.x - h.x) < 50 && Math.abs(b.y + 6 - (h.y - 21)) < 66) this.damage(h.x < b.x ? -1 : 1)
  }

  hitBoss () {
    const b = this.boss
    b.hp--; b.hurt = 0.35; this.shake = 0.12; this.on('bosshit'); this.on('hud')
    this.puffFx(b.x, b.y, 10, '#ffd257')
    if (b.hp > 0) return
    b.phase++; b.hp = 5; b.hurt = 1.4; this.balls = []; this.shake = 0.4
    this.lightLamp(this.lamps[b.phase - 1])
    this.spawn = { ...this.level.start }
    if (b.phase >= 3) {
      b.dead = true; b.t = 0; b.hurt = 0
      for (const e of this.enemies) if (!e.lit) this.light(e)
      this.puffFx(b.x, b.y, 60, '#fff2b3'); this.keeper = { x: this.box.x, y: this.box.y }
      this.state = 'won'; this.stateT = -2.2; this.stats.left = this.life; this.on('mail')
    }
  }

  damage (dir) {
    const h = this.hero
    if (h.hurt > 0 || this.state !== 'play') return
    this.life--; this.stats.hits++; h.hurt = 1.5; h.vx = dir * 210; h.vy = -260; h.ground = false; h.ride = null; h.jumping = false; this.shake = 0.18
    this.puffFx(h.x, h.y - 20, 8, '#f0546a'); this.on('hurt'); this.on('hud')
    if (this.life <= 0) { this.state = 'respawn'; this.stateT = 1; this.on('faint') }
  }

  fallOut () {
    this.life--; this.stats.hits++; this.on('hurt'); this.on('hud')
    this.state = 'respawn'; this.stateT = 0.5
    if (this.life <= 0) this.on('faint')
  }

  puffFx (x, y, n, c) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; const v = 30 + Math.random() * 130; const life = 0.35 + Math.random() * 0.5; this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life, max: life, r: 2 + Math.random() * 3.4, c }) }
  }

  stepFx () { this.fx = this.fx.filter((f) => { f.x += f.vx * DT; f.y += f.vy * DT; f.vy += 160 * DT; f.life -= DT; return f.life > 0 }) }
}
