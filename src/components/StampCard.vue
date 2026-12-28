<!-- Пощенска марка с назъбен ръб -->
<template>
  <span class="stamp" :class="{ off: !got }" :style="{ '--s': size + 'px', '--bg': got ? stamp.bg : '#dbe3e4' }">
    <span class="in"><SpriteImg :name="stamp.art[0]" :frame="stamp.art[1]" :size="size * .62" /></span>
  </span>
</template>
<script setup>
import SpriteImg from './SpriteImg.vue'
defineProps({ stamp: { type: Object, required: true }, got: Boolean, size: { type: Number, default: 110 } })
</script>
<style scoped lang="scss">
.stamp { --r: calc(var(--s) / 24); display: inline-block; width: var(--s); height: calc(var(--s) * 7 / 6); padding: calc(var(--r) * 2.2); background: #fff; flex: none;
  -webkit-mask: radial-gradient(circle at center, #0000 calc(var(--r) * .98), #000 var(--r)) calc(var(--r) * -2) calc(var(--r) * -2) / calc(var(--r) * 4) calc(var(--r) * 4); mask: radial-gradient(circle at center, #0000 calc(var(--r) * .98), #000 var(--r)) calc(var(--r) * -2) calc(var(--r) * -2) / calc(var(--r) * 4) calc(var(--r) * 4), linear-gradient(#000 0 0) center / calc(100% - var(--r) * 2) calc(100% - var(--r) * 2) no-repeat; }
.in { display: grid; place-items: center; width: 100%; height: 100%; background: var(--bg); }
.off .in :deep(.sprite) { filter: brightness(0); opacity: .16; }
</style>
