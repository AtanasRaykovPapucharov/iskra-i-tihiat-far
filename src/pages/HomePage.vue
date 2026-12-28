<template>
  <main class="home">
    <canvas ref="cv" aria-hidden="true" />
    <LangSwitch class="corner" />
    <HubBack float />
    <div class="title">
      <h1>{{ $t('title1') }}<br>{{ $t('title2') }}</h1>
      <p>{{ $t('home.lead') }}</p>
      <div class="btns">
        <q-btn class="big" unelevated :label="$t(started ? 'home.resume' : 'home.play')" :to="started ? '/pat' : '/nivo/1'" @click="unlock" />
        <q-btn class="big alt" unelevated :icon="matHelp" :label="$t('home.help')" @click="help = true" />
        <q-btn v-if="started" class="big alt" unelevated :label="$t('home.fresh')" @click="ask = true" />
      </div>
    </div>
    <q-dialog v-model="ask"><div class="sheet"><h2>{{ $t('home.askTitle') }}</h2><p class="ask">{{ $t('home.ask') }}</p><div class="btns two"><q-btn class="big alt" unelevated :label="$t('home.cancel')" @click="ask = false" /><q-btn class="big" unelevated :label="$t('home.wipe')" @click="fresh" /></div></div></q-dialog>
    <HelpDialog v-model="help" />
  </main>
</template>
<script setup>
import HubBack from '@/components/HubBack.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { matQuestionMark as matHelp } from '@quasar/extras/material-icons'
import LangSwitch from '@/components/LangSwitch.vue'
import HelpDialog from '@/components/HelpDialog.vue'
import { save, reset } from '@/stores/progress.js'
import { unlock } from '@/game/audio.js'
import { Engine, DT } from '@/game/engine.js'
import { Renderer, loadSprites } from '@/game/renderer.js'
const router = useRouter(); const cv = ref(null); const ask = ref(false); const help = ref(false)
const started = computed(() => Object.keys(save.stars).length > 0)
function fresh () { reset(); router.push('/nivo/1') }
let raf, ro, dead = false
onMounted(async () => { // истинската игра се играе сама зад заглавието
  const img = await loadSprites(); if (dead) return
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const e = new Engine(1, {}); e.enemies = []; e.level.signs = []; const r = new Renderer(cv.value, img, e, save.skin); r.demo = true
  const h = e.hero; h.x = 22 * 32; h.y = 320; e.pip.x = h.x; e.pip.y = 260
  for (const l of e.lamps) { l.on = true; l.r = l === e.lamps[0] && !still ? 0 : 900 }
  let last = 0, acc = 0, t = 0
  const frame = (now) => {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; acc += dt
    while (acc >= DT) { t += DT; const c = t % 9; e.step({ right: c > 2.5 && c < 3.5, left: c > 7 && c < 8, jump: c > 2.9 && c < 3.2 }); acc -= DT }
    r.draw(dt)
  }
  if (still) { for (let i = 0; i < 60; i++) e.step({}); r.draw(1) } else raf = requestAnimationFrame(frame)
  ro = new ResizeObserver(() => { r.resize(); r.snap = true; r.draw(0) }); ro.observe(cv.value)
})
onBeforeUnmount(() => { dead = true; cancelAnimationFrame(raf); ro?.disconnect() })
</script>
<style scoped lang="scss">
.home { position: fixed; inset: 0; overflow: auto; background: #6cc4e2; }
canvas { position: fixed; inset: 0; width: 100%; height: 100%; }
.title { position: relative; padding: clamp(28px, 9vh, 96px) clamp(20px, 6vw, 90px); max-width: 1000px;
  h1 { font-size: clamp(46px, 9.5vw, 96px); line-height: .98; color: #fff8e6; -webkit-text-stroke: .12em var(--ink); stroke-linejoin: round; paint-order: stroke fill; }
  p { font-size: clamp(18px, 2.2vw, 22px); font-weight: 700; max-width: 22em; margin: 18px 0 24px; background: var(--paper); border-radius: 14px; padding: 10px 16px; width: fit-content; } }
:lang(en) .title h1 { font-size: clamp(40px, 7.6vw, 82px); }
.btns { display: flex; flex-wrap: wrap; gap: 14px; }
.corner { position: fixed; z-index: 1; top: calc(14px + env(safe-area-inset-top)); right: calc(20px + env(safe-area-inset-right)); }
.ask { margin: 0; }
.two { justify-content: center; }
@media (max-width: 600px) { .title { padding-top: 76px; } }
@media (max-height: 460px) { .title { padding-top: 16px; h1 { font-size: 52px; br { display: none; } } p { margin: 10px 0 14px; } } }
</style>
