<template>
  <q-page><div class="wrap">
    <h2>{{ $t('album.title') }}</h2><p>{{ $t('album.count', { n: save.stamps.length, total: STAMPS.length }) }}</p>
    <div class="stamps">
      <figure v-for="s in STAMPS" :key="s.id"><StampCard :stamp="s" :got="save.stamps.includes(s.id)" :size="112" /><figcaption><b>{{ $t('stamps.' + s.id) }}</b>{{ $t(`stamps.${s.id}_d`) }}</figcaption></figure>
    </div>
    <h2 class="sec">{{ $t('album.diary') }}</h2><p>{{ $t('album.diaryCount', { n: save.pages.length }) }}</p>
    <ol class="diary">
      <li v-for="(l, i) in LEVELS" :key="i" :class="{ no: !save.pages.includes(i + 1) }"><b>{{ i + 1 }}</b><span>{{ save.pages.includes(i + 1) ? $t(`pages.${i}`) : $t('album.hidden', { name: $t('levels.n' + l.id) }) }}</span></li>
    </ol>
  </div></q-page>
</template>
<script setup>
import StampCard from '@/components/StampCard.vue'
import { STAMPS } from '@/game/story.js'
import { LEVELS } from '@/game/levels.js'
import { save } from '@/stores/progress.js'
</script>
<style scoped lang="scss">
p { margin: 4px 0 16px; }
.stamps { background: var(--sea); border-radius: 22px; padding: 22px 14px; display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 22px 12px; }
figure { margin: 0; text-align: center; color: #fff; } figcaption { margin-top: 8px; font-size: 15px; line-height: 1.3; b { display: block; font-size: 17px; } }
.sec { margin-top: 38px; }
.diary { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 12px; li { background: var(--paper); border-radius: 14px; padding: 16px; display: flex; gap: 14px; font-size: 18px; } b { font: 400 28px/1 var(--display); color: var(--coral-d); min-width: 1.2em; } .no { background: #d9e6e9; color: #47616b; b { color: #47616b; } } }
</style>
