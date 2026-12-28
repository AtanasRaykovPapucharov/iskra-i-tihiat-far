<template>
  <q-page><div class="wrap">
    <h2>Албум с марки</h2><p>{{ save.stamps.length }} от {{ STAMPS.length }} марки</p>
    <div class="stamps">
      <figure v-for="s in STAMPS" :key="s.id"><StampCard :stamp="s" :got="save.stamps.includes(s.id)" :size="112" /><figcaption><b>{{ s.name }}</b>{{ s.text }}</figcaption></figure>
    </div>
    <h2 class="sec">Дневникът на пазителя</h2><p>{{ save.pages.length }} от 10 страници. По една е скрита във всяко ниво.</p>
    <ol class="diary">
      <li v-for="(t, i) in PAGES" :key="i" :class="{ no: !save.pages.includes(i + 1) }"><b>{{ i + 1 }}</b><span>{{ save.pages.includes(i + 1) ? t : `Скрита е в „${LEVELS[i].name}“` }}</span></li>
    </ol>
  </div></q-page>
</template>
<script setup>
import StampCard from '@/components/StampCard.vue'
import { STAMPS, PAGES } from '@/game/story.js'
import { LEVELS } from '@/game/levels.js'
import { save } from '@/stores/progress.js'
</script>
<style scoped lang="scss">
p { margin: 4px 0 16px; }
.stamps { background: var(--sea); border-radius: 22px; padding: 22px 14px; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 22px 12px; }
figure { margin: 0; text-align: center; color: #fff; } figcaption { margin-top: 8px; font-size: 15px; line-height: 1.3; b { display: block; font-size: 17px; } }
.sec { margin-top: 38px; }
.diary { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; li { background: var(--paper); border-radius: 14px; padding: 16px; display: flex; gap: 14px; font-size: 18px; } b { font: 400 28px/1 var(--display); color: var(--coral-d); min-width: 1.2em; } .no { background: #d9e6e9; color: #47616b; b { color: #47616b; } } }
</style>
