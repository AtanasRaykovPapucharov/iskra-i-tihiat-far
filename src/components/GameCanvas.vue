<!-- Свързва енджина, рисуването, клавиатурата и звука с Vue -->
<template><canvas ref="el" class="stage" :aria-label="$t('game.field')" /></template>
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Engine, DT } from '@/game/engine.js'
import { Renderer, loadSprites } from '@/game/renderer.js'
import { sfx, music, setLayers, stopMusic, unlock } from '@/game/audio.js'
import { save } from '@/stores/progress.js'
const p = defineProps({ level: { type: Number, required: true }, paused: Boolean, touch: { type: Object, required: true } })
const emit = defineEmits(['hud', 'win', 'sign', 'pause', 'msg', 'keyboard'])
const el = ref(null)
let escDown = false
let e, r, raf, last = 0, acc = 0, ro, dead = false
const keys = { left: false, right: false, jump: false, fire: false }
const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyX: 'fire', KeyF: 'fire', KeyJ: 'fire' }
function key (ev) {
  if (ev.code === 'Escape') { if (ev.type === 'keydown' && !ev.repeat && !p.paused) { ev.stopPropagation(); emit('pause'); escDown = true } else if (ev.type === 'keyup' && escDown) { ev.stopPropagation(); escDown = false } return } // същият Esc да не затвори веднага паузата
  const k = MAP[ev.code]; if (!k || ev.ctrlKey || ev.metaKey) return
  if (p.paused && ev.type === 'keydown') return
  if (!p.paused) { ev.preventDefault(); ev.stopPropagation() } // иначе интервалът натиска бутона с фокус
  if (ev.type === 'keydown') emit('keyboard')
  unlock(); keys[k] = ev.type === 'keydown'
}
const clear = () => { for (const k in keys) keys[k] = false }
const hide = () => { clear(); if (document.hidden) emit('pause') }
const hud = () => emit('hud', { life: e.life, max: e.maxHearts, beads: e.stats.beads, lamps: e.lamps.filter((l) => l.on).length, page: e.stats.page, boss: e.boss && !e.boss.dead ? (3 - e.boss.phase) * 5 - (5 - e.boss.hp) : 0 })
function loop (now) {
  raf = requestAnimationFrame(loop)
  const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now
  if (p.paused) { if (r.dirty) { r.draw(0); r.dirty = false } return }
  acc += dt
  while (acc >= DT) { e.step({ left: keys.left || p.touch.left, right: keys.right || p.touch.right, jump: keys.jump || p.touch.jump, fire: keys.fire || p.touch.fire }); acc -= DT }
  r.draw(dt)
}
onMounted(async () => {
  const img = await loadSprites(); if (dead) return
  e = new Engine(p.level, { upgrades: { ...save.up }, on: (n, d) => {
    if (n === 'hud') hud(); else if (n === 'sign') emit('sign', d); else if (n === 'win') emit('win', d)
    else { sfx(n); if (n === 'lamp') { setLayers(d); if (!e.boss) emit('msg', d < 3 ? 'lamp' : 'open', d) } if (n === 'page') emit('msg', 'page') }
  } })
  r = new Renderer(el.value, img, e, save.skin); r.draw(0); hud()
  music(e.level.world, 0)
  ro = new ResizeObserver(() => { r.resize(); r.dirty = true }); ro.observe(el.value)
  addEventListener('keydown', key, true); addEventListener('keyup', key, true); addEventListener('blur', clear); document.addEventListener('visibilitychange', hide)
  if (import.meta.env.DEV || window.__iskraTest) window.__game = { e, r }
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => { dead = true; cancelAnimationFrame(raf); ro?.disconnect(); stopMusic(); removeEventListener('keydown', key, true); removeEventListener('keyup', key, true); removeEventListener('blur', clear); document.removeEventListener('visibilitychange', hide) })
</script>
<style scoped>.stage { display: block; width: 100%; height: 100%; touch-action: none; user-select: none; }</style>
