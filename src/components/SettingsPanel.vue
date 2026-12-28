<template>
  <div class="set">
    <LangSwitch long />
    <div class="row justify-around"><q-toggle v-model="save.music" :label="$t('set.music')" color="primary" /><q-toggle v-model="save.sfx" :label="$t('set.sfx')" color="primary" /></div>
  </div>
</template>
<script setup>
import LangSwitch from './LangSwitch.vue'
import { save } from '@/stores/progress.js'
</script>
<style scoped>.set { display: grid; gap: 10px; font-size: 17px; }</style>
