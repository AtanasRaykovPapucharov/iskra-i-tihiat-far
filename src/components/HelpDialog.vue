<!-- Правила, бутони и кой кой е. Отваря се от началото, картата, играта и паузата. -->
<template>
  <q-dialog v-model="open">
    <div class="sheet help" role="dialog" aria-labelledby="help-title">
      <header><h2 id="help-title">{{ $t('help.title') }}</h2><q-btn flat round :icon="matClose" :aria-label="$t('set.close')" @click="open = false" /></header>
      <q-tabs v-model="tab" no-caps align="justify" indicator-color="transparent" active-class="act" class="htabs">
        <q-tab v-for="t in ['goal', 'keys', 'things']" :key="t" :name="t" :label="$t('help.tabs.' + t)" />
      </q-tabs>
      <div class="body" tabindex="0">
        <template v-if="tab === 'goal'">
          <ol class="steps">
            <li v-for="(a, i) in [['lamp', 1], ['mailbox', 1], ['page', 0]]" :key="i"><span class="pic"><SpriteImg v-if="i < 2" :name="a[0]" :frame="a[1]" :size="74" /><SpriteImg v-else :name="'hero_' + save.skin" :frame="17" :size="74" /></span><p>{{ $t(`help.steps.${i}`) }}</p></li>
          </ol>
          <h3>{{ $t('help.starsTitle') }}</h3>
          <ul class="st"><li v-for="i in 3" :key="i"><StarRow :n="1" :of="1" :size="26" />{{ $t(`help.stars.${i - 1}`) }}</li></ul>
          <p class="note">{{ $t('help.lose') }}</p><p class="note">{{ $t('help.skip') }}</p>
        </template>
        <table v-else-if="tab === 'keys'">
          <thead><tr><th>{{ $t('help.act') }}</th><th>{{ $t('help.kb') }}</th><th>{{ $t('help.touch') }}</th></tr></thead>
          <tbody>
            <tr><td><b>{{ $t('help.move') }}</b></td><td><kbd>←</kbd><kbd>→</kbd> {{ $t('help.or') }} <kbd>A</kbd><kbd>D</kbd></td><td><span class="tb wide"><q-icon :name="matLeft" /><q-icon :name="matRight" /></span></td></tr>
            <tr><td><b>{{ $t('help.jump') }}</b><i>{{ $t('help.jump_d') }}</i></td><td><kbd>{{ $t('help.space') }}</kbd> {{ $t('help.or') }} <kbd>↑</kbd><kbd>W</kbd></td><td><span class="tb red"><q-icon :name="matUp" /></span></td></tr>
            <tr><td><b>{{ $t('help.glide') }}</b><i>{{ $t('help.glide_d') }}</i></td><td><kbd class="hold">{{ $t('help.space') }}</kbd></td><td><span class="tb red hold"><q-icon :name="matUp" /></span></td></tr>
            <tr><td><b>{{ $t('help.fire') }}</b><i>{{ $t('help.fire_d') }}</i></td><td><kbd>X</kbd> {{ $t('help.or') }} <kbd>F</kbd><kbd>J</kbd></td><td><span class="tb yel"><SpriteImg name="bead" :size="30" /></span></td></tr>
            <tr><td><b>{{ $t('help.pause') }}</b></td><td><kbd>Esc</kbd></td><td><span class="tb"><q-icon :name="matPause" /></span></td></tr>
          </tbody>
        </table>
        <template v-else>
          <h3>{{ $t('help.good') }}</h3>
          <ul class="things"><li v-for="g in GOOD" :key="g"><span class="pic"><SpriteImg :name="g" :size="g === 'raft' ? 62 : 44" /></span><span><b>{{ $t('help.' + g) }}</b>{{ $t(`help.${g}_d`) }}</span></li></ul>
          <h3>{{ $t('help.bad') }}</h3>
          <ul class="things"><li v-for="g in BAD" :key="g"><span class="pic"><SpriteImg :name="g" :size="48" /></span><span><b>{{ $t('help.' + g) }}</b>{{ $t(`help.${g}_d`) }}</span></li></ul>
          <p class="note">{{ $t('help.badNote') }}</p>
        </template>
      </div>
      <footer><q-btn class="big" unelevated :label="$t('help.ok')" @click="open = false" /></footer>
    </div>
  </q-dialog>
</template>
<script setup>
import { ref } from 'vue'
import { matClose, matPause, matArrowBack as matLeft, matArrowForward as matRight, matArrowUpward as matUp } from '@quasar/extras/material-icons'
import SpriteImg from './SpriteImg.vue'
import StarRow from './StarRow.vue'
import { save } from '@/stores/progress.js'
const open = defineModel({ type: Boolean })
const tab = ref('goal')
const GOOD = ['bead', 'heart', 'page', 'spring', 'raft', 'crumble']; const BAD = ['puff', 'hop', 'moth', 'thorn']
</script>
<style scoped lang="scss">
.help { width: 640px; max-width: 94vw !important; max-height: min(720px, 92dvh) !important; padding: 0; gap: 0; overflow: hidden !important; text-align: left; }
header { display: flex; align-items: center; justify-content: space-between; padding: 18px 14px 12px 24px; }
.htabs { background: var(--sea); color: #fff; flex: none; :deep(.q-tab) { min-height: 50px; padding: 0 8px; } :deep(.q-tab__label) { font-size: 17px; font-weight: 700; } :deep(.act) { background: var(--sun); color: var(--ink); } }
.body { overflow: hidden auto; padding: 18px 24px 8px; flex: 1 1 auto; min-height: 0; outline-offset: -4px; }
footer { padding: 12px 24px 20px; display: grid; }
ol, ul { list-style: none; margin: 0; padding: 0; }
h3 { color: var(--sea); margin: 14px 0 8px; &:first-child { margin-top: 0; } }
.steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; li { text-align: center; } p { margin: 8px 0 0; } }
.pic { display: grid; place-items: center; }
.steps .pic { height: 92px; background: var(--sky); border-radius: 14px; }
.st { display: grid; gap: 6px; margin-bottom: 14px; li { display: flex; align-items: center; gap: 10px; } }
.note { margin: 0 0 10px; }
table { width: 100%; border-collapse: collapse; } th { text-align: left; font-size: 15px; font-weight: 600; padding: 0 8px 6px 0; } td { padding: 9px 8px 9px 0; border-top: 2px solid #eadfc4; vertical-align: middle; i { display: block; font-style: normal; font-size: 15px; line-height: 1.25; } } th:last-child, td:last-child { text-align: center; padding-right: 0; }
kbd { display: inline-grid; place-items: center; min-width: 34px; height: 34px; padding: 0 8px; margin: 2px 3px 4px 0; font: 700 16px/1 'Sofia Sans', sans-serif; background: #fff; border-radius: 8px; box-shadow: 0 3px 0 #b9c9cb, 0 0 0 1.5px #b9c9cb; }
.hold { outline: 3px solid var(--sun); outline-offset: 4px; }
.tb { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1.5px #b9c9cb; font-size: 25px; &.wide { width: 84px; border-radius: 14px; gap: 10px; } &.red { background: var(--coral); color: #fff; box-shadow: none; } &.yel { background: var(--sun); box-shadow: none; } }
.things { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; margin-bottom: 14px; li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 10px; align-items: center; min-height: 56px; line-height: 1.25; } b { display: block; } }
@media (max-width: 520px) { header { padding-left: 18px; } .body { padding: 16px 16px 6px; } footer { padding: 10px 16px 16px; } .steps { grid-template-columns: 1fr; gap: 10px; li { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 12px; align-items: center; text-align: left; } p { margin: 0; } .pic { height: 78px; } } .things li { grid-template-columns: 48px minmax(0, 1fr); } .things { gap: 8px; } .things :deep(.sprite) { zoom: .78; } }
@media (max-width: 520px) { .things { grid-template-columns: 1fr; gap: 6px; li { min-height: 46px; } } }
// На тесен екран се показва само управлението, което устройството има
@media (max-width: 520px) and (pointer: coarse) { th:nth-child(2), td:nth-child(2) { display: none; } }
@media (max-width: 520px) and (pointer: fine) { th:nth-child(3), td:nth-child(3) { display: none; } td:nth-child(2) { text-align: left; } }
@media (max-height: 560px) { header { padding: 8px 10px 6px 20px; h2 { font-size: 23px; } } .htabs :deep(.q-tab) { min-height: 40px; } .body { padding-top: 12px; } footer { padding: 8px 20px 14px; } }
</style>
