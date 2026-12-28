<template>
  <q-page class="map">
    <section class="cta"><div class="inner">
      <SpriteImg :name="'hero_' + save.skin" :frame="allDone ? 17 : 0" :size="92" />
      <div v-if="allDone" class="t"><h2>{{ $t('map.done') }}</h2><p>{{ $t('map.doneText', { n: starsTotal }) }}</p></div>
      <template v-else><div class="t"><p>{{ $t('map.next') }}</p><h2>{{ nextLevel }}. {{ $t('levels.n' + nextLevel) }}</h2></div><q-btn class="big" unelevated :label="$t('map.play')" @click="go(nextLevel)" /></template>
    </div></section>
    <section v-for="w in worlds" :key="w.i" :class="['world', 'w' + w.i, { grey: !w.open }]">
      <div class="inner">
        <div class="head"><h2>{{ $t('worlds.w' + w.i) }}</h2><p>{{ $t('worlds.t' + w.i) }}</p></div>
        <ol>
          <li v-for="l in w.levels" :key="l.id">
            <component :is="unlocked(l.id) ? 'button' : 'div'" class="isle" :class="{ now: l.id === nextLevel && unlocked(l.id), locked: !unlocked(l.id) }" @click="unlocked(l.id) && go(l.id)">
              <span class="art"><SpriteImg :name="w.art[l.k][0]" :frame="w.art[l.k][1]" :size="84" /><SpriteImg v-if="l.id === nextLevel && unlocked(l.id)" :name="'hero_' + save.skin" :size="62" class="me" /></span>
              <span class="ground"><b>{{ l.id }}</b></span>
              <span class="name">{{ $t('levels.n' + l.id) }}</span>
              <StarRow v-if="unlocked(l.id)" :n="save.stars[l.id] || 0" :size="22" /><span v-else class="lock"><q-icon :name="matLock" /> {{ $t('map.lock', { n: l.id - 1 }) }}</span>
            </component>
          </li>
        </ol>
      </div>
    </section>
  </q-page>
</template>
<script setup>
import { useRouter } from 'vue-router'
import { matLock } from '@quasar/extras/material-icons'
import SpriteImg from '@/components/SpriteImg.vue'
import StarRow from '@/components/StarRow.vue'
import { LEVELS } from '@/game/levels.js'
import { save, unlocked, nextLevel, allDone, starsTotal } from '@/stores/progress.js'
import { unlock, sfx } from '@/game/audio.js'
const router = useRouter()
const arts = [[['deco', 0], ['deco', 2], ['deco', 1]], [['deco', 3], ['deco', 4], ['deco', 5]], [['deco', 7], ['deco', 8], ['deco', 6]], [['deco', 10]]]
const worlds = arts.map((art, i) => { const levels = LEVELS.filter((l) => l.world === i).map((l, k) => ({ ...l, k })); return { i, art, levels, open: unlocked(levels[0].id) } })
function go (id) { unlock(); sfx('click'); router.push('/nivo/' + id) }
</script>
<style scoped lang="scss">
.cta { background: var(--paper); padding: 14px 16px; .inner { display: flex; align-items: center; gap: 16px; } .t { flex: 1; min-width: 0; } p { margin: 0; } h2 { font-size: clamp(21px, 5vw, 30px); } }
.world { padding: 28px 16px 34px; color: var(--ink); }
.w0 { background: #9fdbe8; } .w1 { background: #ffc98a; } .w2 { background: #b9aaf0; } .w3 { background: #ffe08a; padding-bottom: 48px; }
.grey { background: #cdd5d8; :deep(.sprite) { filter: grayscale(1); } }
.inner { max-width: 1040px; margin: 0 auto; }
.head p { margin: 6px 0 14px; font-size: 18px; }
ol { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 12px; }

.isle { width: 100%; background: none; border: 0; padding: 0; font: inherit; color: inherit; display: flex; flex-direction: column; align-items: center; text-align: center; cursor: pointer; transition: transform .15s; border-radius: 18px;
  &:hover:not(.locked), &:focus-visible { transform: translateY(-5px); } &.locked { cursor: default; } }
.art { height: 84px; display: flex; align-items: flex-end; justify-content: center; }
.me { margin-left: -12px; animation: hop 1.4s ease-in-out infinite; }
@keyframes hop { 50% { transform: translateY(-7px); } }
.ground { width: 100%; max-width: 230px; height: 50px; border-radius: 12px 12px 46px 46px; display: grid; place-items: center; border: 3px solid var(--ink); font-size: 22px; color: var(--ink); background: linear-gradient(#74c46a 0 13px, #d99b6c 13px); b { margin-top: 10px; } }
.w1 .ground { background: linear-gradient(#ffd28a 0 13px, #d98870 13px); } .w2 .ground { background: linear-gradient(#54c9cf 0 13px, #a69de6 13px); } .w3 .ground { background: linear-gradient(#e2604a 0 13px, #fff8e6 13px); }
.grey .ground, .locked .ground { background: linear-gradient(#9aa7ac 0 13px, #c3ccce 13px); }
.now .ground { outline: 5px solid var(--paper); outline-offset: 3px; }
.name { font-weight: 800; margin: 12px 0 2px; font-size: 18px; line-height: 1.2; }
.lock { font-size: 15px; }
@media (max-width: 480px) { .cta .inner { gap: 10px; :deep(.sprite) { zoom: .68; } .big { padding: 6px 18px; font-size: 18px; } } .name { font-size: 16px; } .me { margin-left: -34px; } }
</style>
