<template>
  <div class="game" :class="{ touch: isTouch }" @contextmenu.prevent>
    <div class="view">
      <GameCanvas :key="run" :level="id" :paused="paused" :touch="touch" @hud="hud = $event" @win="onWin" @sign="sign = $event" @pause="onPause" @msg="flash" />
      <div class="hud">
        <div class="pill" role="img" :aria-label="`Сърца: ${hud.life} от ${hud.max}`"><img v-for="i in hud.max" :key="i" :src="heart" alt="" :class="{ off: i > hud.life }"></div>
        <div class="pill num"><img :src="bead" alt="Светлинки">{{ hud.beads }}</div>
        <div v-if="id !== 10" class="pill num"><SpriteImg name="lamp" :frame="hud.lamps === 3 ? 1 : 0" :size="28" /><span aria-label="Запалени фенери">{{ hud.lamps }}/3</span></div>
        <img v-if="hud.page" class="pg" :src="page" alt="Страницата е намерена">
        <q-space />
        <q-btn round unelevated class="pause" :icon="matPause" aria-label="Пауза" @click="pause = true" />
      </div>
      <div v-if="id === 10 && hud.boss" class="boss"><span>Тишината</span><i><b :style="{ width: hud.boss / 15 * 100 + '%' }" /></i></div>
      <transition name="q-transition--jump-down"><div v-if="sign && !paused && (id !== 10 || hud.boss)" class="hint" :class="{ low: id === 10 }">{{ HINTS[sign][isTouch ? 1 : 0] }}</div></transition>
      <transition name="q-transition--scale"><div v-if="msg" :key="msg" class="msg">{{ msg }}</div></transition>
    </div>
    <div v-if="isTouch" class="pads">
      <div class="pad" @pointerdown="steer" @pointermove="steer" @pointerup="stopSteer" @pointercancel="stopSteer">
        <span :class="{ on: touch.left }"><q-icon :name="matLeft" /></span><span :class="{ on: touch.right }"><q-icon :name="matRight" /></span>
      </div>
      <div class="acts">
        <button class="fire" :class="{ on: touch.fire }" aria-label="Светлинка" @pointerdown.prevent="hold('fire', $event)" @pointerup="touch.fire = false" @pointercancel="touch.fire = false"><img :src="bead" alt=""></button>
        <button class="jump" :class="{ on: touch.jump }" aria-label="Скок" @pointerdown.prevent="hold('jump', $event)" @pointerup="touch.jump = false" @pointercancel="touch.jump = false"><q-icon :name="matUp" /></button>
      </div>
    </div>

    <StoryDialog v-if="story" :lines="story" :last="result ? 'Край' : 'Тръгваме!'" @done="storyDone" />

    <q-dialog v-model="pause">
      <div class="sheet card">
        <h2>Пауза</h2><p>{{ level.name }}</p>
        <q-btn class="big" unelevated label="Продължи" @click="pause = false" />
        <q-btn class="big alt" unelevated label="Отначало" @click="restart" />
        <q-btn class="big alt" unelevated label="Към картата" to="/pat" />
        <div class="row justify-around"><q-toggle v-model="save.music" label="Музика" color="primary" /><q-toggle v-model="save.sfx" label="Звуци" color="primary" /></div>
      </div>
    </q-dialog>

    <q-dialog :model-value="!!result && !story" persistent>
      <div v-if="result" class="sheet card win">
        <SpriteImg :name="'hero_' + save.skin" :frame="17" :size="92" class="hero" />
        <h2>{{ id === 10 ? 'Писмото е доставено!' : 'Пратката пристигна!' }}</h2>
        <div class="bigstars"><span v-for="(g, i) in shown" :key="i" :class="{ g }"><StarOne :on="g" /></span></div>
        <ul>
          <li :class="{ ok: result.got[0] }">Нивото е минато</li>
          <li :class="{ ok: result.got[1] }">Светлинки: {{ result.s.found || 0 }} от {{ result.s.total }} (нужни {{ Math.ceil(result.s.total * .75) }})</li>
          <li :class="{ ok: result.got[2] }">Загубени сърца: {{ result.s.hits }} (най-много 1)</li>
        </ul>
        <div class="earn coins"><img :src="bead" alt="">+{{ result.s.beads }} светлинки</div>
        <blockquote v-if="result.s.page">„{{ PAGES[id - 1] }}“</blockquote>
        <div v-if="result.stamps.length" class="new"><div v-for="s in result.stamps" :key="s"><StampCard :stamp="STAMPS.find((q) => q.id === s)" got :size="86" /></div><strong>{{ result.stamps.length > 1 ? 'Нови марки в албума!' : 'Нова марка в албума!' }}</strong></div>
        <div class="foot"><q-btn v-if="id < 10" class="big" unelevated label="Следващо ниво" @click="router.replace('/nivo/' + (id + 1))" />
        <q-btn class="big alt" unelevated label="Карта" to="/pat" /></div>
        <q-btn flat no-caps label="Пробвай пак" @click="restart" />
      </div>
    </q-dialog>
  </div>
</template>
<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { matPause, matArrowBack as matLeft, matArrowForward as matRight, matArrowUpward as matUp } from '@quasar/extras/material-icons'
import GameCanvas from '@/components/GameCanvas.vue'
import StoryDialog from '@/components/StoryDialog.vue'
import SpriteImg from '@/components/SpriteImg.vue'
import StampCard from '@/components/StampCard.vue'
import StarOne from '@/components/StarOne.vue'
import { LEVELS } from '@/game/levels.js'
import { HINTS, STORY, PAGES, STAMPS } from '@/game/story.js'
import { save, finish, unlocked } from '@/stores/progress.js'
import { sfx, unlock } from '@/game/audio.js'
import heart from '@/assets/icon-heart.png'
import bead from '@/assets/icon-bead.png'
import page from '@/assets/icon-page.png'
const p = defineProps({ id: { type: Number, required: true } })
const router = useRouter()
const run = ref(0); const pause = ref(false); const sign = ref(null); const msg = ref(''); const story = ref(null); const result = ref(null); const shown = ref([])
const hud = ref({ life: 3, max: 3, beads: 0, lamps: 0, page: false, boss: 0 })
const touch = reactive({ left: false, right: false, jump: false, fire: false })
const isTouch = ref(matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)
const level = computed(() => LEVELS.find((l) => l.id === p.id) || LEVELS[0])
const paused = computed(() => pause.value || !!story.value || !!result.value)
watch(() => p.id, (id) => {
  if (!level.value || level.value.id !== id || !unlocked(id)) return router.replace('/pat')
  run.value++; result.value = null; sign.value = null; pause.value = false
  story.value = STORY[id] && !save.seen.includes(id) ? STORY[id] : null
}, { immediate: true })
watch(paused, () => Object.keys(touch).forEach((k) => { touch[k] = false }))
function storyDone () { if (!result.value) save.seen.push(p.id); story.value = null; unlock(); if (result.value) reveal() }
function onPause (force) { if (story.value || result.value) return; pause.value = force === true ? true : !pause.value }
function restart () { result.value = null; pause.value = false; sign.value = null; run.value++ }
let mt; function flash (m) { msg.value = m; clearTimeout(mt); mt = setTimeout(() => { msg.value = '' }, 1700) }
function onWin (s) { result.value = { s, ...finish(p.id, s) }; shown.value = [false, false, false]; if (p.id === 10) story.value = STORY.end; else reveal() }
const timers = []
function reveal () { result.value.got.forEach((g, i) => timers.push(setTimeout(() => { shown.value[i] = g; if (g) sfx('star') }, 350 + i * 380))) }
onBeforeUnmount(() => { clearTimeout(mt); timers.forEach(clearTimeout) })
function hold (k, ev) { unlock(); touch[k] = true; ev.currentTarget.setPointerCapture?.(ev.pointerId) }
function steer (ev) { if (ev.type === 'pointerdown') { unlock(); ev.currentTarget.setPointerCapture?.(ev.pointerId) } else if (!touch.left && !touch.right) return; ev.preventDefault(); const b = ev.currentTarget.getBoundingClientRect(); const l = ev.clientX < b.left + b.width / 2; touch.left = l; touch.right = !l }
function stopSteer () { touch.left = touch.right = false }
</script>
<style scoped lang="scss">
.game { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--ink); user-select: none; -webkit-user-select: none; touch-action: none; }
.view { position: relative; flex: 1; min-height: 0; }
.hud { position: absolute; inset: 0 0 auto; display: flex; gap: 8px; align-items: center; padding: calc(10px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left)); pointer-events: none; > * { pointer-events: auto; } }
.pill { height: 42px; padding: 0 10px; display: flex; align-items: center; gap: 3px; background: var(--paper); border-radius: 14px; img { width: 25px; height: 25px; } img.off { filter: grayscale(1); opacity: .35; } &.num { font-weight: 800; font-size: 19px; font-variant-numeric: tabular-nums; gap: 5px; } }
.pg { width: 34px; }
.pause { background: var(--paper); color: var(--ink); width: 46px; height: 46px; }
.boss { position: absolute; top: 66px; left: 50%; transform: translateX(-50%); width: min(420px, 74vw); text-align: center; font-family: var(--display); font-size: 19px; color: #fff; text-shadow: 0 1px 4px #17333f; i { display: block; height: 14px; border-radius: 8px; background: #23303d; padding: 3px; } b { display: block; height: 100%; border-radius: 5px; background: var(--sun); transition: width .2s; } }
.hint { position: absolute; top: 72px; left: 50%; translate: -50% 0; width: max-content; max-width: min(520px, 90%); background: var(--paper); border-radius: 14px; padding: 10px 16px; font-weight: 700; text-align: center; pointer-events: none; }
.hint.low { top: 122px; }
.msg { position: absolute; top: 34%; left: 0; right: 0; text-align: center; font-family: var(--display); font-size: clamp(26px, 6vw, 44px); color: #fff; -webkit-text-stroke: 7px var(--ink); paint-order: stroke fill; pointer-events: none; }
.pads { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px calc(16px + env(safe-area-inset-right)) calc(18px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left)); }
.pad { display: flex; border-radius: 24px; overflow: hidden; touch-action: none; span { width: 78px; height: 84px; display: grid; place-items: center; font-size: 38px; background: #fff8e6; color: var(--ink); pointer-events: none; &:first-child { border-right: 3px solid var(--ink); } &.on { background: var(--sky); } } }
.acts { display: flex; gap: 14px; align-items: center; button { border: 0; border-radius: 50%; display: grid; place-items: center; touch-action: none; padding: 0; &.on { transform: scale(.93); } } .fire { width: 68px; height: 68px; background: var(--sun); img { width: 38px; pointer-events: none; } } .jump { width: 88px; height: 88px; background: var(--coral); color: #fff; font-size: 44px; } }
@media (orientation: portrait) { .pads { min-height: 30vh; } }
@media (orientation: landscape) and (max-height: 560px) { .pads { position: absolute; inset: auto 0 0; pointer-events: none; opacity: .84; > * { pointer-events: auto; } } }
.sheet { width: 400px; max-width: 94vw; display: flex; flex-direction: column; gap: 14px; background: var(--paper); text-align: center; padding: 24px 22px; p { margin: -8px 0 4px; } }
.win { gap: 10px; h2 { font-size: 27px; } .hero { margin: -6px auto -6px; } ul { list-style: none; padding: 0; margin: 0; text-align: left; } li { padding: 3px 0 3px 30px; position: relative; &::before { content: ''; position: absolute; left: 4px; top: 8px; width: 13px; height: 13px; border-radius: 50%; border: 3px solid #9db2b6; } &.ok::before { background: #2f9379; border-color: #2f9379; } } blockquote { margin: 0; padding: 12px 14px; background: #fff; border-radius: 12px; font-style: normal; text-align: left; } }
.bigstars { display: flex; justify-content: center; gap: 6px; span { transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); &.g { transform: scale(1.14); } } }
.earn { justify-content: center; }
.foot { position: sticky; bottom: -24px; margin: 0 -22px; padding: 10px 16px 16px; background: var(--paper); display: flex; gap: 10px; .big { flex: 1 1 auto; padding: 6px 12px; font-size: 18px; } }
.new { filter: drop-shadow(0 1px 2px #17333f66); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; }
</style>
