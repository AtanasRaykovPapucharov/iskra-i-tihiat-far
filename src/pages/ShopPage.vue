<template>
  <q-page><div class="wrap">
    <div class="intro"><SpriteImg name="pip" :size="96" /><div><h2>{{ $t('shop.title') }}</h2><p>{{ $t('shop.lead') }}</p></div></div>
    <div class="ups">
      <div v-for="u in SHOP" :key="u.id" class="card up">
        <SpriteImg :name="u.icon[0]" :frame="u.icon[1]" :size="58" />
        <div class="t"><h3>{{ $t('shop.' + u.id) }}</h3><p>{{ $t(`shop.${u.id}_d`) }}</p><span class="lv" role="img" :aria-label="$t('shop.level', { n: save.up[u.id] })"><i v-for="k in 2" :key="k" :class="{ on: k <= save.up[u.id] }" /></span></div>
        <q-btn class="big" unelevated :disable="save.up[u.id] > 1 || save.beads < u.cost[save.up[u.id]]" @click="buy(u)"><span v-if="save.up[u.id] > 1">{{ $t('shop.full') }}</span><span v-else class="coins"><img :src="bead" :alt="$t('shop.price')">{{ u.cost[save.up[u.id]] }}<small v-if="save.beads < u.cost[save.up[u.id]]">{{ $t('shop.need', { n: u.cost[save.up[u.id]] - save.beads }) }}</small></span></q-btn>
      </div>
    </div>
    <h2 class="sec">{{ $t('shop.coats') }}</h2>
    <div class="skins">
      <div v-for="s in SKINS" :key="s.id" class="card skin" :class="{ on: save.skin === s.id }">
        <img :src="pics[s.id]" alt=""><h3>{{ $t('shop.' + s.id) }}</h3>
        <q-btn class="big" :class="{ alt: save.skins.includes(s.id) }" unelevated :disable="save.skin === s.id || (!save.skins.includes(s.id) && save.beads < s.cost)" @click="wear(s)"><span v-if="save.skin === s.id">{{ $t('shop.on') }}</span><span v-else-if="save.skins.includes(s.id)">{{ $t('shop.wear') }}</span><span v-else class="coins"><img :src="bead" :alt="$t('shop.price')">{{ s.cost }}<small v-if="save.beads < s.cost">{{ $t('shop.need', { n: s.cost - save.beads }) }}</small></span></q-btn>
      </div>
    </div>
  </div></q-page>
</template>
<script setup>
import SpriteImg from '@/components/SpriteImg.vue'
import { SHOP, SKINS } from '@/game/story.js'
import { save } from '@/stores/progress.js'
import { sfx, unlock } from '@/game/audio.js'
import bead from '@/assets/icon-bead.png'
import coral from '@/assets/skin-coral.png'
import mint from '@/assets/skin-mint.png'
import plum from '@/assets/skin-plum.png'
import sun from '@/assets/skin-sun.png'
const pics = { coral, mint, plum, sun }
function buy (u) { const c = u.cost[save.up[u.id]]; if (c > save.beads) return; save.beads -= c; save.up[u.id]++; unlock(); sfx('buy') }
function wear (s) { if (!save.skins.includes(s.id)) { if (save.beads < s.cost) return; save.beads -= s.cost; save.skins.push(s.id) } save.skin = s.id; unlock(); sfx('buy') }
</script>
<style scoped lang="scss">
.intro { display: flex; gap: 16px; align-items: center; margin-bottom: 20px; p { margin: 8px 0 0; max-width: 34em; } }
.intro > div { min-width: 0; }
@media (max-width: 480px) { .intro { align-items: flex-start; gap: 12px; h2 { font-size: 25px; } :deep(.sprite) { zoom: .66; } } }
.ups { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); }
.up { display: grid; grid-template-columns: 60px minmax(0, 1fr); gap: 12px 14px; align-items: center; align-content: space-between; p { margin: 4px 0 8px; } .big { grid-column: 1 / -1; } }
.lv { display: inline-flex; gap: 6px; i { width: 34px; height: 10px; border-radius: 5px; background: #d3dedf; &.on { background: #2f9379; } } }
.coins small { font-size: 15px; font-weight: 600; margin-left: 6px; white-space: nowrap; }
.sec { margin: 34px 0 14px; }
.skins { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.skin { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 12px; text-align: center; padding: 16px 10px 20px; img { height: 124px; } .coins img { height: 26px; } &.on { background: var(--paper); outline: 4px solid var(--ink); } .big { padding: 6px 16px; } }
</style>
