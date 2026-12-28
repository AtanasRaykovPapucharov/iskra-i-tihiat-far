// Game Book Hub: адресът на хъба, дали играта е отворена през него, марките и звездите в профила.
import { gbh } from './gbh.js'

export const HUB_URL = 'https://gamebookhub.com'
/** къде води бутонът ← (блокът „Игри“ в хъба) */
export const HUB_BACK = `${HUB_URL}/#games`

/** отворена като път на хъба (gamebookhub.com/iskra/) */
export const inHub = typeof location !== 'undefined' && /(^|\.)gamebookhub\.com$/.test(location.hostname)

/** нова марка в албума → трофей в профила в хъба (непознатите id-та хъбът ги пропуска) */
export function reportStamp(id) {
  if (id) gbh.ending(String(id)).catch(() => {})
}

/** марките, получени преди връзката с хъба (или на друго устройство) */
export function reportStamps(ids = []) {
  const sent = new Set(gbh.localEndings())
  for (const id of ids) if (!sent.has(id)) reportStamp(id)
}

/** „Докъде си стигнал“ – показва се в профила в хъба */
export function reportStars(n, total = 30) {
  gbh.status({
    label: `Звезди: ${n} от ${total}`,
    label_en: `Stars: ${n} of ${total}`,
    percent: Math.round((n / total) * 100)
  })
}
