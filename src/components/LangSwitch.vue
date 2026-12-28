<template>
  <div class="lang" role="group" :aria-label="$t('set.lang')">
    <button v-for="l in [['bg', 'БГ', 'Български'], ['en', 'EN', 'English']]" :key="l[0]" :lang="l[0]" :aria-pressed="save.lang === l[0]" :aria-label="l[2]" @click="save.lang = l[0]">{{ long ? l[2] : l[1] }}</button>
  </div>
</template>
<script setup>
import { save } from '@/stores/progress.js'
defineProps({ long: Boolean })
</script>
<style scoped lang="scss">
.lang { display: inline-flex; background: #fff; border-radius: 14px; padding: 4px; gap: 4px; }
button { border: 0; font: 800 17px/1 'Sofia Sans', sans-serif; min-width: 46px; height: 40px; padding: 0 12px; border-radius: 11px; background: none; color: var(--ink); cursor: pointer; flex: 1; &[aria-pressed=true] { background: var(--sea); color: #fff; } }
</style>
