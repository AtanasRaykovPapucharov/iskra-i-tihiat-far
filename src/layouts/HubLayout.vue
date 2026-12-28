<template>
  <q-layout view="hHh lpR fFf" class="hub">
    <q-header class="top">
      <div class="bar">
        <q-btn flat round :icon="matHome" aria-label="Начален екран" to="/" />
        <q-space />
        <span class="coins" :aria-label="`${starsTotal} звезди от 30`"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z" fill="#ffc93f" stroke="#a8611d" stroke-width="1.6" stroke-linejoin="round" /></svg>{{ starsTotal }}/30</span>
        <span class="coins"><img :src="bead" alt="Светлинки">{{ save.beads }}</span>
        <q-btn flat round :icon="save.music || save.sfx ? matVolumeUp : matVolumeOff" :aria-label="save.music || save.sfx ? 'Изключи звука' : 'Включи звука'" @click="mute" />
      </div>
    </q-header>
    <q-page-container><router-view /></q-page-container>
    <q-footer class="tabs">
      <q-tabs no-caps align="justify" active-color="dark" indicator-color="transparent" active-class="act">
        <q-route-tab to="/pat" exact :icon="matMap" label="Карта" />
        <q-route-tab to="/rabotilnica" :icon="matBuild" label="Работилница" />
        <q-route-tab to="/album" :icon="matAuto" label="Албум" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>
<script setup>
import { matHome, matMap, matBuild, matAutoStories as matAuto, matVolumeUp, matVolumeOff } from '@quasar/extras/material-icons'
import { save, starsTotal } from '@/stores/progress.js'
import bead from '@/assets/icon-bead.png'
const mute = () => { const on = !(save.music || save.sfx); save.music = on; save.sfx = on }
</script>
<style scoped lang="scss">
.hub { background: var(--sky); }
.top { background: var(--sea); color: #fff; padding-top: env(safe-area-inset-top); }
.bar { max-width: 1040px; margin: 0 auto; display: flex; align-items: center; gap: 16px; padding: 6px 10px; font-size: 18px; }
.tabs { background: var(--paper); color: #47616b; padding-bottom: env(safe-area-inset-bottom); :deep(.q-tabs) { max-width: 640px; margin: 0 auto; } :deep(.q-tab) { min-height: 62px; } :deep(.q-tab__label) { font-size: 15px; font-weight: 700; } :deep(.act) { background: var(--sun); color: var(--ink); } }
</style>
