<template>
  <q-layout view="hHh lpR fFf" class="hub">
    <q-header class="top">
      <div class="bar">
        <HubBack />
        <q-btn flat round :icon="matHome" :aria-label="$t('nav.home')" to="/" />
        <q-space />
        <span class="coins" role="img" :aria-label="$t('nav.starsAll', { n: starsTotal })"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z" fill="#ffc93f" stroke="#a8611d" stroke-width="1.6" stroke-linejoin="round" /></svg>{{ starsTotal }}/30</span>
        <span class="coins"><img :src="bead" :alt="$t('nav.beads')">{{ save.beads }}</span>
        <q-btn flat round :icon="matHelp" :aria-label="$t('nav.help')" @click="help = true" />
        <q-btn flat round :icon="matSettings" :aria-label="$t('nav.settings')" @click="settings = true" />
      </div>
    </q-header>
    <q-page-container><router-view /></q-page-container>
    <q-footer class="tabs">
      <q-tabs no-caps align="justify" active-color="dark" indicator-color="transparent" active-class="act">
        <q-route-tab to="/pat" exact :icon="matMap" :label="$t('nav.map')" />
        <q-route-tab to="/rabotilnica" :icon="matBuild" :label="$t('nav.shop')" />
        <q-route-tab to="/album" :icon="matAuto" :label="$t('nav.album')" />
      </q-tabs>
    </q-footer>
    <HelpDialog v-model="help" />
    <q-dialog v-model="settings"><div class="sheet"><h2>{{ $t('set.title') }}</h2><SettingsPanel /><q-btn class="big" unelevated :label="$t('set.close')" @click="settings = false" /></div></q-dialog>
  </q-layout>
</template>
<script setup>
import HubBack from '@/components/HubBack.vue'
import { ref } from 'vue'
import HelpDialog from '@/components/HelpDialog.vue'
import SettingsPanel from '@/components/SettingsPanel.vue'
import { matHome, matMap, matBuild, matAutoStories as matAuto, matSettings, matQuestionMark as matHelp } from '@quasar/extras/material-icons'
import { save, starsTotal } from '@/stores/progress.js'
import bead from '@/assets/icon-bead.png'
const help = ref(false); const settings = ref(false)
</script>
<style scoped lang="scss">
.hub { background: var(--sky); }
.top { background: var(--sea); color: #fff; padding-top: env(safe-area-inset-top); }
.bar { max-width: 1040px; margin: 0 auto; display: flex; align-items: center; gap: 12px; padding: 6px 10px; font-size: 18px; }
@media (max-width: 420px) { .bar { gap: 6px; font-size: 17px; } }
.tabs { background: var(--paper); color: #47616b; padding-bottom: env(safe-area-inset-bottom); :deep(.q-tabs) { max-width: 640px; margin: 0 auto; } :deep(.q-tab) { min-height: 62px; } :deep(.q-tab__label) { font-size: 15px; font-weight: 700; } :deep(.act) { background: var(--sun); color: var(--ink); } }
</style>
