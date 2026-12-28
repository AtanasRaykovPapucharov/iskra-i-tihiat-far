<!-- Показва един кадър от спрайт атласа в интерфейса -->
<template><span class="sprite" :style="style" aria-hidden="true" /></template>
<script setup>
import { computed } from 'vue'
import { atlasInfo, atlasSrc } from '@/game/renderer.js'
const p = defineProps({ name: { type: String, required: true }, frame: { type: Number, default: 0 }, size: { type: Number, default: 64 }, flip: Boolean })
const style = computed(() => {
  const s = atlasInfo.sprites[p.name]; const [x, y] = s.f[p.frame % s.f.length]; const k = p.size / Math.max(s.w, s.h)
  return { width: s.w * k + 'px', height: s.h * k + 'px', backgroundImage: `url(${atlasSrc})`, backgroundPosition: `${-x * k}px ${-y * k}px`, backgroundSize: `${1024 * k}px auto`, transform: p.flip ? 'scaleX(-1)' : null }
})
</script>
<style scoped>.sprite { display: inline-block; background-repeat: no-repeat; flex: none; }</style>
