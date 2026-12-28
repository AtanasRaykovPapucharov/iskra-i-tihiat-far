// Връзка с Game Book Hub (gamebookhub.com/iskra/): напредъкът в облака, марките и звездите в профила.
// Първо в boot списъка. Без мрежа или отворена направо (не от хъба) – играта работи само локално, както досега.
import { defineBoot } from '@quasar/app-vite'
import { gbh } from '@/gbh.js'
import { reportStamps, reportStars } from '@/hub.js'
import { save, starsTotal, reloadSave } from '@/stores/progress.js'

const GBH_API = 'https://cnuswftyjhnbghkxkqup.supabase.co/functions/v1/gbh-api'

export default defineBoot(async ({ router }) => {
  // токените от хъба не трябва да остават в адреса
  router?.isReady().then(() => {
    const q = { ...router.currentRoute.value.query }
    if ('gbh_api' in q || 'gbh_token' in q) {
      delete q.gbh_api
      delete q.gbh_token
      router.replace({ query: q })
    }
  })

  try {
    await gbh.init({ book: 'iskra', apiUrl: GBH_API })
    // целият напредък е в 'iskra-far-v1'
    await gbh.syncStorage({ prefix: 'iskra-far-v1' })
    reloadSave() // progress.js вече е прочел паметта – взимаме и каквото е дошло от облака
    reportStamps(save.stamps)
    if (starsTotal.value) reportStars(starsTotal.value)
  } catch (e) {
    console.warn('[gbh]', e)
  }
})
