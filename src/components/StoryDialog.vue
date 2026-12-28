<!-- Разговор между героите: докосни, за да продължиш -->
<template>
  <q-dialog :model-value="true" persistent position="bottom" @keydown.enter.prevent="next">
    <div class="story">
      <img :key="who" class="face" :class="who" :src="faces[who]" alt="">
      <div class="bubble">
        <h3>{{ $t('who.' + who) }}</h3>
        <p aria-live="polite">{{ $t(`story.${text}.${i}`) }}</p>
        <div class="row items-center justify-between no-wrap">
          <q-btn flat no-caps dense padding="8px 10px" :label="$t('story.skip')" @click="$emit('done')" />
          <q-btn class="big" unelevated autofocus :label="$t(i < lines.length - 1 ? 'story.next' : last)" @click="next" />
        </div>
      </div>
    </div>
  </q-dialog>
</template>
<script setup>
import { ref, computed } from 'vue'
import { sfx } from '@/game/audio.js'
import iskra from '@/assets/portrait-iskra.png'
import iskraHappy from '@/assets/portrait-iskra_happy.png'
import pip from '@/assets/portrait-pip.png'
import keeper from '@/assets/portrait-keeper.png'
import hush from '@/assets/portrait-hush.png'
const faces = { iskra, iskra_happy: iskraHappy, pip, keeper, hush }
const p = defineProps({ lines: { type: Array, required: true }, text: { type: String, required: true }, last: { type: String, default: 'story.go' } })
const emit = defineEmits(['done'])
const i = ref(0)
const who = computed(() => p.lines[i.value])
const next = () => { sfx('click'); if (i.value < p.lines.length - 1) i.value++; else emit('done') }
</script>
<style scoped lang="scss">
.story { width: min(760px, 100vw); max-width: none !important; background: none; box-shadow: none; overflow: visible !important; padding: 0 12px calc(14px + env(safe-area-inset-bottom)); display: flex; align-items: flex-end; border-radius: 0; }
.face { width: clamp(92px, 24vw, 168px); margin-right: -22px; margin-bottom: 26px; z-index: 1; animation: pop .25s ease-out; flex: none; border-radius: 50%; background: #9fdbe8; border: 5px solid #fff; aspect-ratio: 1; object-fit: contain; padding: 6px; &.hush { background: #b9bfd2; } &.keeper { background: #ffd98a; } &.pip { background: #bfe6d8; } }
.bubble { flex: 1; min-width: 0; background: var(--paper); border-radius: 22px; padding: 18px 18px 18px 36px; h3 { color: var(--sea); } p { font-size: 19px; margin: 8px 0 14px; min-height: 3.9em; } }
@media (max-width: 480px) { .bubble { padding-left: 30px; p { font-size: 17px; min-height: 5.6em; } } }
@keyframes pop { from { transform: translateY(14px) scale(.92); } }
</style>
