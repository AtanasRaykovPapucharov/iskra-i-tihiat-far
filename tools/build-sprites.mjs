// Рисува всички спрайтове като SVG и ги сглобява в един PNG атлас + JSON карта.
// Пусни:  npm run sprites
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets')
const SCALE = 2 // пиксели на логическа единица
const INK = '#23303d'
const ink = (w = 1.8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const sprites = [] // {name,w,h,frames:[svg]}
const add = (name, w, h, frames) => sprites.push({ name, w, h, frames: [].concat(frames) })
const sin = (t) => Math.sin(t * Math.PI * 2)
const rot = (a, x, y, s) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`

/* ───────────── Искра, куриерката ───────────── */
export const SKINS = {
  coral: { coat: '#f0644a', shade: '#c9452f', scarf: '#ffd257', boots: '#2f8f8a', bag: '#8a5a3b' },
  mint: { coat: '#4fbf9f', shade: '#2f9379', scarf: '#ff8f6b', boots: '#7a4f86', bag: '#a0653d' },
  plum: { coat: '#8d62c4', shade: '#6a449c', scarf: '#8ce3d6', boots: '#e0913a', bag: '#5f4a3d' },
  sun: { coat: '#ffc63d', shade: '#dc9a1c', scarf: '#e4536b', boots: '#3c6fb5', bag: '#7b4a34' }
}
function hero (c, { bob = 0, legF = 0, legB = 0, arm = 10, armB = -10, eye = 'open', flap = 0, lift = 0, mouth = 'smile', glide = false }) {
  const y = bob
  const leg = (x, a, dark) => rot(a, x, 45 + y, `
    <path d="M${x - 3} ${44 + y}h6v8h-6z" fill="${dark ? '#3a4b63' : '#4b6184'}" ${ink(1.5)}/>
    <path d="M${x - 3.6} ${50.5 + y}h7.2v1.6q4.6.6 4.6 4.2v1.2h-11.8z" fill="${c.boots}" ${ink(1.5)}/>`)
  const f = flap
  const eyes = {
    open: `<ellipse cx="33.5" cy="${22 + y}" rx="2.1" ry="3.2" fill="${INK}"/><ellipse cx="25.8" cy="${22 + y}" rx="2.1" ry="3.2" fill="${INK}"/><circle cx="34.2" cy="${20.7 + y}" r=".9" fill="#fff"/><circle cx="26.5" cy="${20.7 + y}" r=".9" fill="#fff"/>`,
    closed: `<path d="M31.4 ${22 + y}q2.1 2 4.2 0M23.7 ${22 + y}q2.1 2 4.2 0" fill="none" ${ink(1.5)}/>`,
    happy: `<path d="M31.4 ${23 + y}q2.1-3.4 4.2 0M23.7 ${23 + y}q2.1-3.4 4.2 0" fill="none" ${ink(1.6)}/>`,
    hurt: `<path d="M31.6 ${20 + y}l3.6 2-3.6 2M27.8 ${20 + y}l-3.6 2 3.6 2" fill="none" ${ink(1.5)}/>`
  }[eye]
  const mouths = {
    smile: `<path d="M28.6 ${26.6 + y}q1.6 1.6 3.2 0" fill="none" ${ink(1.3)}/>`,
    open: `<path d="M28 ${26 + y}h4.4q-.2 3.4-2.2 3.4t-2.2-3.4z" fill="#a83a3f" ${ink(1.1)}/>`,
    o: `<ellipse cx="30.4" cy="${27.6 + y}" rx="1.3" ry="1.7" fill="#a83a3f" ${ink(1)}/>`
  }[mouth]
  const armS = (a, back) => rot(a, back ? 22 : 31, 35 + y, `
    <path d="M${back ? 19.4 : 28.4} ${34 + y}q2.8-3 5.6 0l.4 8h-6.4z" fill="${back ? c.shade : c.coat}" ${ink(1.5)}/>
    <circle cx="${back ? 22.2 : 31.2}" cy="${43.6 + y}" r="2.5" fill="#f7c9a4" ${ink(1.3)}/>`)
  return `
  <path d="M20 ${32.5 + y}C12 ${31 + y + f} 9 ${38 + y - f * 1.6} 1.5 ${34 + y + f * 1.8 - lift}l1.6 6.2C10 ${43 + y - f} 14 ${36.5 + y + f} 21 ${37 + y}z" fill="${c.scarf}" ${ink(1.5)}/>
  ${armS(armB, true)}
  ${leg(24.5, legB, true)}${leg(31, legF, false)}
  ${glide ? `<path d="M21 ${34 + y}Q6 ${30 + y - lift} 5 ${43 + y - lift}Q12 ${40 + y} 19 ${46 + y}zM35 ${34 + y}Q50 ${30 + y - lift} 51 ${43 + y - lift}Q44 ${40 + y} 37 ${46 + y}z" fill="${c.shade}" ${ink(1.6)}/>` : ''}
  <path d="M21 ${32 + y}q7-3 14 0l3.4 ${15.4}q-10 3.4-20.8 0z" fill="${c.coat}" ${ink()}/>
  <path d="M21 ${32 + y}l-3.4 15.4q3 1 6 1.4l1-15.6z" fill="${c.shade}"/>
  <path d="M29 ${34 + y}l1 14.6" fill="none" stroke="${c.shade}" stroke-width="1.2"/>
  <circle cx="31.6" cy="${38 + y}" r="1.1" fill="${c.scarf}"/><circle cx="32" cy="${42.6 + y}" r="1.1" fill="${c.scarf}"/>
  <path d="M34 ${33 + y}L20 ${42 + y}" fill="none" stroke="${INK}" stroke-width="3"/><path d="M34 ${33 + y}L20 ${42 + y}" fill="none" stroke="${c.bag}" stroke-width="1.4"/>
  <path d="M13.6 ${39.4 + y}h10.4v8.6h-10.4z" fill="${c.bag}" ${ink(1.5)}/><path d="M13.6 ${39.4 + y}l5.2 4.4 5.2-4.4" fill="#fff4dc" ${ink(1.2)}/>
  <path d="M15 ${23 + y}C12 ${7 + y} 23 ${3 + y} 29 ${4.5 + y}C39 ${4 + y} 44.5 ${12 + y} 42 ${25 + y}Q40 ${31.4 + y} 36 ${31.4 + y}H20Q15 ${30 + y} 15 ${23 + y}z" fill="#5b3350" ${ink()}/>
  <path d="M27 ${5 + y}q-1-5 4.6-5.4q-2 2.6 1.4 5.6z" fill="#5b3350" ${ink(1.4)}/>
  <path d="M20.4 ${20 + y}Q20.6 ${14 + y} 26 ${13 + y}L36.4 ${12.4 + y}Q39.6 ${15 + y} 39.4 ${22 + y}Q38.6 ${30.8 + y} 30 ${30.8 + y}Q21 ${30.8 + y} 20.4 ${20 + y}z" fill="#fbd3b0"/>
  <path d="M19.6 ${20.4 + y}Q20 ${11 + y} 29 ${10 + y}Q26.4 ${15 + y} 19.6 ${20.4 + y}zM28 ${10.4 + y}Q37 ${9 + y} 40.4 ${20 + y}Q35 ${17.6 + y} 28 ${10.4 + y}z" fill="#5b3350"/>
  <path d="M20 ${11 + y}Q25 ${5.8 + y} 31 ${7 + y}" fill="none" stroke="#8a5478" stroke-width="2" stroke-linecap="round"/>
  <circle cx="22.8" cy="${26.4 + y}" r="1.9" fill="#f59d86" opacity=".75"/><circle cx="36.8" cy="${26.4 + y}" r="1.9" fill="#f59d86" opacity=".75"/>
  ${eyes}${mouths}
  <path d="M19.4 ${31.4 + y}q9 4.6 17.6 0l1 3.6q-9.6 4.6-19.6 0z" fill="${c.scarf}" ${ink(1.5)}/>
  ${armS(arm, false)}`
}
for (const [id, c] of Object.entries(SKINS)) {
  const F = []
  for (let i = 0; i < 4; i++) F.push(hero(c, { bob: [0, 0.5, 1, 0.5][i], flap: sin(i / 4) * 1.2, eye: i === 3 ? 'closed' : 'open' })) // 0-3 стои
  for (let i = 0; i < 8; i++) { // 4-11 тича
    const s = sin(i / 8)
    F.push(hero(c, { bob: -Math.abs(sin(i / 8)) * 2.4 + 0.6, legF: -s * 46, legB: s * 46, arm: s * 52, armB: -s * 52, flap: sin(i / 4) * 2.6, lift: 3 }))
  }
  F.push(hero(c, { legF: -38, legB: 26, arm: -120, armB: 60, flap: -3, lift: -6, mouth: 'open' })) // 12 скок
  F.push(hero(c, { legF: -14, legB: 20, arm: -80, armB: 80, flap: 2, lift: 9, mouth: 'o' })) // 13 пада
  F.push(hero(c, { legF: -10, legB: 14, arm: -95, armB: 95, flap: 1, lift: 5, glide: true, eye: 'happy' })) // 14 плъзга се
  F.push(hero(c, { legF: -14, legB: 10, arm: -95, armB: 95, flap: -1.5, lift: 8, glide: true, eye: 'happy' })) // 15
  F.push(hero(c, { legF: -30, legB: 34, arm: -70, armB: 70, eye: 'hurt', mouth: 'o', flap: -3 })) // 16 удар
  F.push(hero(c, { arm: -160, armB: 10, eye: 'happy', mouth: 'open', flap: 1 })) // 17 радост
  F.push(hero(c, { bob: -2, arm: -165, armB: 160, eye: 'happy', mouth: 'open', flap: -2, legF: -16, legB: 16 })) // 18
  add('hero_' + id, 56, 66, F.map((f) => `<g transform="translate(0 6)">${f}</g>`))
}

/* ───────────── Пип, фенерчето-робот ───────────── */
const pip = (i, mood = 0) => {
  const r = [11, 6, 1.6, 6][i % 4]
  return `<circle cx="16" cy="20" r="14" fill="#ffe89a" opacity=".32"/>
  <ellipse cx="16" cy="4" rx="${r}" ry="1.8" fill="#cfe9ea" ${ink(1.2)}/><path d="M16 4v5" ${ink(2)}/>
  <path d="M9 11.4q7-5.4 14 0z" fill="#d08a3e" ${ink(1.5)}/>
  <path d="M8 11.4h16l1.6 13H6.4z" fill="#fff0a8" ${ink(1.6)}/><path d="M8 11.4h4l-1.4 13H6.4z" fill="#ffd45e"/>
  <path d="M5.4 24.4h21.2l-3 4.4H8.4z" fill="#d08a3e" ${ink(1.5)}/>
  ${mood ? `<path d="M10.6 18.4q2-2.8 4 0M17.6 18.4q2-2.8 4 0" fill="none" ${ink(1.5)}/>` : `<ellipse cx="12.8" cy="17.4" rx="1.7" ry="2.4" fill="${INK}"/><ellipse cx="19.8" cy="17.4" rx="1.7" ry="2.4" fill="${INK}"/>`}
  <path d="M14.8 21.4q1.5 1.3 3 0" fill="none" ${ink(1.2)}/>`
}
add('pip', 32, 32, [0, 1, 2, 3].map((i) => pip(i)))

/* ───────────── Обитатели на мъглата (сиви → светнали) ───────────── */
const puff = (i, lit) => {
  const s = [0, 1.6, 0, -1.4][i]; const step = [3, 0, -3, 0][i]
  const a = lit ? ['#ffe3a3', '#ffc3a0', '#7a5136'] : ['#a9a8bd', '#83829b', '#3c3c50']
  return `<path d="M${14 + step} 33q-5 0-4.6-4h9.2q.4 4-4.6 4zM${28 - step} 33q-5 0-4.6-4h9.2q.4 4-4.6 4z" fill="${a[2]}" ${ink(1.4)}/>
  <path d="M7 ${30}Q0 ${29} 2.6 ${21 + s}Q1.6 ${12 + s} 11 ${12 + s}Q14 ${4 + s} 22 ${5.6 + s}Q30 ${4 + s} 32 ${12 + s}Q40.6 ${13 + s} 38.6 ${22 + s}Q40 30 33 30.4Q21 33.4 7 30z" fill="${a[0]}" ${ink()}/>
  <path d="M5 27Q3 29 7.4 29.4Q21 32.4 33 29.6Q38.6 28.6 37.8 23Q32 27.4 24 26.4Q12 28.6 5 27z" fill="${a[1]}"/>
  ${lit ? `<path d="M22 ${17 + s}q2.4-3.4 4.8 0M31 ${17 + s}q2-3.2 4 0" fill="none" ${ink(1.7)}/><path d="M26.6 ${21 + s}q2.4 2.8 4.8 0" fill="none" ${ink(1.5)}/><circle cx="21.6" cy="${21 + s}" r="2" fill="#ff8d78" opacity=".7"/>`
    : `<ellipse cx="25" cy="${18 + s}" rx="3" ry="3.4" fill="#fff" ${ink(1.2)}/><ellipse cx="33" cy="${18 + s}" rx="2.8" ry="3.4" fill="#fff" ${ink(1.2)}/><circle cx="26" cy="${18.8 + s}" r="1.4" fill="${INK}"/><circle cx="34" cy="${18.8 + s}" r="1.4" fill="${INK}"/><path d="M21 ${12.6 + s}l6.6 2.8M37 ${12.6 + s}l-5.4 2.8" ${ink(2)}/><path d="M26 ${25 + s}q3-2.6 6 0" fill="none" ${ink(1.5)}/>`}`
}
const hop = (i, lit) => { // Пружинко: ламаринено петленце на пружина
  const h = [0, 6, -4][i]; const a = lit ? ['#ff9f6b', '#e26c48', '#ffd257'] : ['#9ba3ad', '#79828e', '#b9bec6']
  let sp = ''; const y0 = 24 + h; const n = 3; const st = (40 - y0) / n
  for (let k = 0; k < n; k++) sp += `M12 ${y0 + k * st}Q21 ${y0 + (k + 0.9) * st} 29 ${y0 + (k + 0.5) * st}`
  return `<path d="${sp}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#d6dde2" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M11 41.4q9.6-4 19 0z" fill="${a[1]}" ${ink(1.5)}/>
  <path d="M8 ${16 + h}q-7-4-6-11q6 2 9 6z" fill="${a[1]}" ${ink(1.5)}/>
  <path d="M8 ${14 + h}Q10 ${6 + h} 20 ${8 + h}Q23 ${2 + h} 30 ${4 + h}Q36 ${6 + h} 34 ${14 + h}Q34 ${26 + h} 20 ${26.6 + h}Q7 ${25 + h} 8 ${14 + h}z" fill="${a[0]}" ${ink()}/>
  <path d="M9 ${19 + h}Q11 ${26 + h} 20 ${26 + h}Q31 ${25.4 + h} 33.4 ${17 + h}Q26 ${23 + h} 9 ${19 + h}z" fill="${a[1]}"/>
  <path d="M24 ${4.4 + h}q0-5 3.4-3.4q3-3 4 .4q3.4 0 1.6 4.4z" fill="${lit ? '#e4536b' : '#6d7480'}" ${ink(1.4)}/>
  <path d="M34 ${9 + h}l6 2.6-6 2.4z" fill="${a[2]}" ${ink(1.4)}/>
  ${lit ? `<path d="M26 ${11 + h}q2-3 4 0" fill="none" ${ink(1.6)}/>` : `<circle cx="28.4" cy="${10.4 + h}" r="2.8" fill="#fff" ${ink(1.2)}/><circle cx="29.2" cy="${10.8 + h}" r="1.2" fill="${INK}"/><path d="M25 ${6.4 + h}l6 2" ${ink(1.8)}/>`}
  <circle cx="13.6" cy="${18 + h}" r="1.2" fill="${INK}" opacity=".5"/><circle cx="19" cy="${20.6 + h}" r="1.2" fill="${INK}" opacity=".5"/>`
}
const moth = (i, lit) => {
  const w = [0, 7, 15, 7][i]; const a = lit ? ['#9be7da', '#ffd98a', '#e98ab0'] : ['#8f8fae', '#b3b3c9', '#5b5b78']
  const wing = (s) => `<g transform="translate(24 20) scale(${s} 1)"><path d="M2 0Q6 ${-20 + w * 1.5} 20 ${-15 + w * 1.5}Q24 ${-4 + w} 12 ${3 + w * 0.3}Q18 ${10 + w * 0.2} 9 ${12}Q3 9 2 2z" fill="${a[0]}" ${ink(1.6)}/><circle cx="13" cy="${-6 + w}" r="3.4" fill="${a[1]}"/></g>`
  return `${wing(-1)}${wing(1)}<path d="M20 11q-2-7-7-7M28 11q2-7 7-7" fill="none" ${ink(1.5)}/>
  <ellipse cx="24" cy="21" rx="6.4" ry="10" fill="${a[2]}" ${ink()}/><path d="M18.4 24h11.2M19.6 28h8.8" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
  ${lit ? `<path d="M19.6 17q1.6-2.6 3.2 0M25.2 17q1.6-2.6 3.2 0" fill="none" ${ink(1.4)}/>` : `<circle cx="21.4" cy="17" r="2.3" fill="#ffe57a" ${ink(1)}/><circle cx="26.6" cy="17" r="2.3" fill="#ffe57a" ${ink(1)}/><circle cx="21.6" cy="17.4" r=".9" fill="${INK}"/><circle cx="26.4" cy="17.4" r=".9" fill="${INK}"/>`}`
}
for (const lit of [false, true]) {
  const s = lit ? '_lit' : ''
  add('puff' + s, 42, 36, [0, 1, 2, 3].map((i) => puff(i, lit)))
  add('hop' + s, 42, 44, [0, 1, 2].map((i) => hop(i, lit)))
  add('moth' + s, 48, 36, [0, 1, 2, 3].map((i) => moth(i, lit)))
}

/* ───────────── Тишината (последният противник) и Пазителят ───────────── */
const hush = (i, hurt) => {
  const s = sin(i / 4) * 4; const c = hurt ? ['#d9b6a4', '#b98c86'] : ['#7f86a0', '#626985']
  return `<path d="M22 70Q18 20 72 12Q128 14 128 68Q130 100 ${140 + s} 128Q124 ${120 - s} 116 ${136 + s}Q104 ${122 + s} 94 ${140 - s}Q80 ${124 - s} 68 ${142 + s}Q58 ${124 + s} 44 ${138 - s}Q36 ${122 + s} 10 ${130 - s}Q24 104 22 70z" fill="${c[0]}" ${ink(2.6)}/>
  <path d="M22 70Q20 104 10 ${130 - s}Q36 ${122 + s} 44 ${138 - s}Q50 128 58 ${127 + s}Q36 96 44 60Q48 32 72 12Q18 20 22 70z" fill="${c[1]}"/>
  <path d="M44 66Q44 32 76 30Q110 32 110 66Q110 92 77 94Q44 92 44 66z" fill="#2c3246" ${ink(2.2)}/>
  <path d="M36 ${98 + s}q-26 2-28 ${18 - s}q8 6 16 2q-2 8 4 8q12-6 16-16z" fill="${c[0]}" ${ink(2.2)}/><path d="M116 ${98 - s}q26 2 28 ${18 + s}q-8 6-16 2q2 8-4 8q-12-6-16-16z" fill="${c[0]}" ${ink(2.2)}/>
  ${hurt ? '<path d="M56 58l12 6-12 6M98 58l-12 6 12 6" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M54 56Q64 58 70 65Q64 74 57 70Q53 64 54 56zM100 56Q90 58 84 65Q90 74 97 70Q101 64 100 56z" fill="#cfe6f5"/><circle cx="64" cy="66" r="2.6" fill="#2c3246"/><circle cx="90" cy="66" r="2.6" fill="#2c3246"/>'}
  <path d="M70 84q7-5 14 0" fill="none" stroke="#cfe6f5" stroke-width="2.4" stroke-linecap="round"/>`
}
add('hush', 154, 148, [0, 1, 2, 3].map((i) => hush(i, false)))
add('hush_hurt', 154, 148, [hush(0, true)])
const keeper = (i) => `
  <path d="M20 57q-1-20 5-26h15q6 8 6 26z" fill="#3d6f9e" ${ink()}/><path d="M20 57q-1-20 5-26h4q-4 12-3 26z" fill="#2b5379"/>
  <circle cx="35" cy="45" r="1.3" fill="#ffd257"/><circle cx="35.4" cy="51" r="1.3" fill="#ffd257"/>
  <path d="M21 57h10v4H19zM34 57h9l2 4H34z" fill="#4a3a35" ${ink(1.4)}/>
  <circle cx="33" cy="21" r="11" fill="#f3c7a2" ${ink()}/>
  <path d="M23 24Q22 ${42 + i} 35 ${44 + i}Q47 ${40 + i} 44.4 24Q40 30 34 28Q28 30 23 24z" fill="#f7f4ec" ${ink(1.6)}/>
  <path d="M20 17q2-13 14-12.6q12 .6 12 12.6z" fill="#e2604a" ${ink()}/><path d="M18 18h30v-3.4H18z" fill="#c9452f" ${ink(1.5)}/><circle cx="33.4" cy="4.4" r="2.6" fill="#ffd257" ${ink(1.3)}/>
  <path d="M28.4 21.6q1.6-2.4 3.2 0M37 21.6q1.6-2.4 3.2 0" fill="none" ${ink(1.5)}/><circle cx="34.8" cy="25" r="2.6" fill="#ee9d84" ${ink(1.2)}/>
  ${rot(i ? -20 : 0, 42, 36, `<path d="M40 34l9 10-3 3-9-7z" fill="#3d6f9e" ${ink(1.5)}/><path d="M44 42h11v8H44z" fill="#fff4dc" ${ink(1.4)}/><path d="M44 42l5.5 4.6L55 42" fill="none" ${ink(1.1)}/><circle cx="49.6" cy="47" r="1.5" fill="#e2604a"/>`)}`
add('keeper', 60, 62, [keeper(0), keeper(1)])

/* ───────────── Предмети ───────────── */
const bead = (k) => { // светлинка: стъклена капка със звезден блясък
  const sx = Math.max(0.16, Math.abs(Math.cos(k * Math.PI / 6)))
  return `<circle cx="12" cy="12" r="11" fill="#ffe27a" opacity=".28"/><g transform="translate(12 12) scale(${sx} 1)"><path d="M0-9Q7-1 6 3.4Q4.8 8.4 0 8.4T-6 3.4Q-7-1 0-9z" fill="#ffc93f" stroke="#a8611d" stroke-width="1.6"/><path d="M0-6Q3.4-.4 3 3Q1.6 5.6 0 5.6z" fill="#fff0b0"/><circle cx="-2.4" cy="2.4" r="1.6" fill="#fff"/></g>`
}
add('bead', 24, 24, [0, 1, 2, 3, 4, 5].map(bead))
add('heart', 26, 26, [0, 1].map((i) => `<g transform="translate(13 13) scale(${1 - i * 0.1})"><path d="M0 9.6Q-10.6 2.4-9.6-3.4Q-8.4-9.4-3-8.4Q-.8-7.8 0-5Q.8-7.8 3-8.4Q8.4-9.4 9.6-3.4Q10.6 2.4 0 9.6z" fill="#f0546a" ${ink(1.8)}/><path d="M-6.6-3q.6-3 3.4-2.8" fill="none" stroke="#ffd0d4" stroke-width="2" stroke-linecap="round"/></g>`))
add('page', 30, 32, [0, 1].map((i) => `<circle cx="15" cy="16" r="14" fill="#bff3ea" opacity="${0.35 + i * 0.15}"/><g transform="rotate(${-8 + i * 6} 15 16)"><path d="M7 5h12l5 5v17H7z" fill="#fff9e8" ${ink(1.7)}/><path d="M19 5v5h5" fill="#e6d9b8" ${ink(1.4)}/><path d="M10 13h10M10 17h11M10 21h7" stroke="#8a7a66" stroke-width="1.5" stroke-linecap="round"/><path d="M15 27l2-3 2 3 0-5h-4z" fill="#f0644a"/></g>`))
const lamp = (on) => `${on ? '<circle cx="24" cy="20" r="19" fill="#ffe27a" opacity=".35"/><circle cx="24" cy="20" r="13" fill="#fff2b3" opacity=".6"/>' : ''}
  <path d="M21.6 32h4.8l1 38h-6.8z" fill="${on ? '#3f7f86' : '#5d6a74'}" ${ink()}/><path d="M14 76q1-7 7-7h6q6 0 7 7z" fill="${on ? '#2f666c' : '#4b5660'}" ${ink()}/>
  <path d="M15.4 12h17.2l-3 20H18.4z" fill="${on ? '#fff0a0' : '#8f9aa3'}" ${ink()}/><path d="M24 12v20" ${ink(1.3)}/>
  <path d="M13 12Q24 1 35 12z" fill="${on ? '#e2883a' : '#6b7781'}" ${ink()}/><circle cx="24" cy="4.4" r="2.4" fill="${on ? '#ffd257' : '#8f9aa3'}" ${ink(1.4)}/>
  ${on ? '<path d="M24 16.6Q29 23 27 26.6Q24 30 21 26.6Q19 23 24 16.6z" fill="#ff9b3d"/>' : ''}`
add('lamp', 48, 78, [lamp(false), lamp(true)])
const box = (open, wave) => `<path d="M27 40h10v36H27z" fill="#8a5a3b" ${ink()}/><path d="M18 77q14-6 28 0z" fill="#6c452c" ${ink(1.5)}/>
  <path d="M8 44V25Q9 12 22 12h22Q57 13 57 26v18z" fill="${open ? '#37a6a0' : '#77858d'}" ${ink(2)}/><path d="M8 44V25Q9 12 21 12Q32 14 32 26v18z" fill="${open ? '#2b8782' : '#616e76'}" ${ink(1.8)}/>
  ${open ? `<path d="M11 41V26q1-10 9.6-10.6Q29 17 29 27v14z" fill="#20424a"/><path d="M12 28h17v11H12z" fill="#fff4dc" ${ink(1.3)}/><path d="M12 28l8.5 6.6L29 28" fill="none" ${ink(1.2)}/>` : '<path d="M14 28h12" ' + ink(2.4) + '/>'}
  ${rot(open ? wave : 80, 44, 24, `<path d="M42.4 24V5h13v8H46v11z" fill="${open ? '#ffc93f' : '#99a5ac'}" ${ink(1.5)}/>`)}`
add('mailbox', 64, 80, [box(false, 0), box(true, -4), box(true, 6)])
const spring = (k) => { const h = [0, 7, -3][k]; return `<path d="M14 26q0-8 2-${12 - h}h8q2 5 2 ${12 - h}z" fill="#c9b8f2" ${ink()}/><path d="M2 ${15 + h}Q4 ${2 + h} 20 ${2 + h}Q36 ${2 + h} 38 ${15 + h}Q20 ${21 + h} 2 ${15 + h}z" fill="#ffc93f" ${ink()}/><ellipse cx="13" cy="${9 + h}" rx="3.6" ry="2.6" fill="#f08a3c"/><ellipse cx="25" cy="${7 + h}" rx="4" ry="2.4" fill="#f08a3c"/><ellipse cx="31.6" cy="${12.6 + h}" rx="2.4" ry="1.8" fill="#f08a3c"/>` }
add('spring', 40, 28, [0, 1, 2].map(spring))
add('thorn', 32, 24, ['#8fd3e8', '#c79a62', '#c18cf0', '#9aa6bd'].map((c) => `<path d="M1 24L6 7l5 17zM8 24L16 1l8 23zM21 24l5-15 5 15z" fill="${c}" ${ink(1.6)}/><path d="M16 1l-8 23h5zM6 7L1 24h3zM26 9l-5 15h3z" fill="#fff" opacity=".45"/>`))
add('raft', 96, 34, [0, 1].map((i) => `<ellipse cx="14" cy="26" rx="${i ? 11 : 4}" ry="2.2" fill="#d9eef0" ${ink(1.2)}/><ellipse cx="82" cy="26" rx="${i ? 4 : 11}" ry="2.2" fill="#d9eef0" ${ink(1.2)}/><path d="M14 14v12M82 14v12" ${ink(2.4)}/><path d="M3 4q45-5 90 0v9q-45 6-90 0z" fill="#e6a65c" ${ink(2)}/><path d="M3 9q45 6 90 0v4q-45 6-90 0z" fill="#b87436"/><path d="M27 2.6v13M50 2v14M72 2.6v13" stroke="${INK}" stroke-width="1.3" opacity=".6"/>`))
add('crumble', 32, 20, [0, 1].map((i) => `<path d="M1.4 4q0-2.6 3-2.6h23.2q3 0 3 2.6v6q0 5-5 5l-4 3.4-5-3-5 4-5-4q-5.2-.4-5.2-5.4z" fill="${i ? '#e9d6c0' : '#d9bfa4'}" ${ink(1.7)}/><path d="${i ? 'M8 2l4 6-3 6M21 2l-2 5 4 7' : 'M12 2l2 5-2 4'}" fill="none" ${ink(1.3)}/>`))
add('cloudplat', 32, 22, ['M34 3H9Q1 4 1.4 10Q2 18 11 17Q17 22 24 17.6Q29 21 34 17z', 'M-4 3H36V17Q29 22 22 17.4Q14 22 8 17.4Q2 21-4 17z', 'M-2 3H23Q31 4 30.6 10Q30 18 21 17Q15 22 8 17.6Q3 21-2 17z'].map((d) => `<path d="${d}" fill="#f6fbff" ${ink(1.7)}/><path d="M4 15q6 3 12 0t12 0" fill="none" stroke="#bcd6e6" stroke-width="2.4" stroke-linecap="round"/>`))
add('sign', 36, 40, [`<path d="M15.6 18h5v22h-5z" fill="#8a5a3b" ${ink(1.5)}/><path d="M2 5q16-4 32 0v15q-16 4-32 0z" fill="#e8b878" ${ink(1.8)}/><path d="M18 8v5.6" ${ink(3)}/><circle cx="18" cy="17.4" r="1.6" fill="${INK}"/>`])
add('orb', 24, 24, [0, 1].map((i) => `<circle cx="12" cy="12" r="${11 - i}" fill="#ffe27a" opacity=".35"/><circle cx="12" cy="12" r="7" fill="#ffc93f"/><circle cx="12" cy="12" r="${4 + i}" fill="#fffbe0"/>`))
add('fogball', 28, 28, [0, 1].map((i) => rot(i * 45, 14, 14, `<path d="M14 2q6 0 7 4q5 2 4.6 8q.4 6-4.6 8q-2 4-7 4t-7-4q-5-2-4.6-8q-.4-6 4.6-8q1-4 7-4z" fill="#71789a" ${ink(1.8)}/><path d="M9 14q0-5 5-5q5.4.4 5 5q-.6 4-4 3.6" fill="none" stroke="#c4c9de" stroke-width="2" stroke-linecap="round"/>`)))

/* ───────────── Плочки: 4 свята × 16 форми (горе,дясно,долу,ляво) ───────────── */
const WORLDS = [
  { body: '#c17d50', dark: '#9d5f3c', top: '#74c46a', hi: '#b2e67f', kind: 'grass' },
  { body: '#b8634e', dark: '#934a3c', top: '#e2a04c', hi: '#ffd28a', kind: 'copper' },
  { body: '#564f96', dark: '#413b78', top: '#54c9cf', hi: '#b3f4ee', kind: 'crystal' },
  { body: '#e9e0cd', dark: '#c8bba1', top: '#e2604a', hi: '#ff9d7f', kind: 'stone' }
]
WORLDS.forEach((p, wi) => {
  const fr = []
  for (let m = 0; m < 16; m++) {
    const [u, r, d, l] = [m & 1, m & 2, m & 4, m & 8].map(Boolean) // има ли съсед
    const x0 = l ? -14 : 1; const x1 = r ? 46 : 31; const y0 = u ? -14 : 1; const y1 = d ? 46 : 31; const R = 9
    const rr = (a, b) => (!a && !b ? R : 0)
    const [tl, tr, br, bl] = [rr(u, l), rr(u, r), rr(d, r), rr(d, l)]
    const shape = `M${x0 + tl} ${y0}H${x1 - tr}Q${x1} ${y0} ${x1} ${y0 + tr}V${y1 - br}Q${x1} ${y1} ${x1 - br} ${y1}H${x0 + bl}Q${x0} ${y1} ${x0} ${y1 - bl}V${y0 + tl}Q${x0} ${y0} ${x0 + tl} ${y0}z`
    const id = `c${wi}_${m}`
    const tex = {
      grass: `<ellipse cx="9" cy="21" rx="4" ry="2.6" fill="${p.dark}"/><ellipse cx="24" cy="26" rx="3" ry="2" fill="${p.dark}"/><circle cx="22" cy="17" r="1.6" fill="${p.dark}"/>`,
      copper: `<path d="M0 16H32M0 31.4H32M9 0V16M25 16V32" stroke="${p.dark}" stroke-width="2.2"/><path d="M12 3h16M3 19.4h18" stroke="#d58468" stroke-width="1.8"/>`,
      crystal: `<path d="M8 28l5-11 5 11zM22 14l4-9 4 9z" fill="${p.dark}"/><path d="M13 17l2 11h3z" fill="#7d74c4"/>`,
      stone: `<path d="M0 .5H32M0 16.5H32M16 0V16M4 16V32M28 16V32" stroke="${p.dark}" stroke-width="1.6"/>`
    }[p.kind]
    const cap = {
      grass: `<path d="M-14-4H46V9Q42 15 38 9.6Q35 14 32 9Q27 15 22.6 9.4Q18 15.6 13 9.6Q9 14 5 9.4Q2.6 12 0 9Q-6 14-14 9z" fill="${p.top}" ${ink(1.4)}/><path d="M-14 4H46" stroke="${p.hi}" stroke-width="3.6"/>`,
      copper: `<path d="M-14-4H46V11H-14z" fill="${p.top}" ${ink(1.4)}/><path d="M-14 4H46" stroke="${p.hi}" stroke-width="2.6"/><circle cx="8" cy="7.8" r="1.5" fill="${INK}"/><circle cx="24" cy="7.8" r="1.5" fill="${INK}"/>`,
      crystal: `<path d="M-14-4H46V8L40 14 34 8 28 13 21 8 15 15 8 8 3 12 0 8-14 9z" fill="${p.top}" ${ink(1.4)}/><path d="M-14 3.8H46" stroke="${p.hi}" stroke-width="3"/>`,
      stone: `<path d="M-14-4H46V10H-14z" fill="${p.top}" ${ink(1.4)}/><path d="M-14 4H46" stroke="${p.hi}" stroke-width="2.6"/>`
    }[p.kind]
    fr.push(`<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${p.body}"/><g clip-path="url(#${id})">${tex}${d ? '' : `<path d="M-14 26H46V40H-14z" fill="${p.dark}" opacity=".6"/>`}${u ? '' : cap}</g><path d="${shape}" fill="none" ${ink(2)}/>`)
  }
  add('tile' + wi, 32, 32, fr)
})

/* ───────────── Украса ───────────── */
const deco = [
  // градини: дърво, храст, цветя
  `<path d="M29 80q2-16 0-30h9q-1 14 2 30z" fill="#8d5a3c" ${ink()}/><path d="M12 50Q0 46 6 34Q2 20 18 18Q24 4 38 8Q54 6 55 22Q68 28 61 41Q60 54 45 51Q34 58 25 51Q18 54 12 50z" fill="#5cb571" ${ink(2)}/><path d="M14 44Q24 50 34 45Q46 50 57 42Q56 51 45 49Q34 55 25 49Q18 51 14 44z" fill="#3f9360"/><circle cx="24" cy="28" r="3.4" fill="#ff8f6b" ${ink(1.3)}/><circle cx="42" cy="22" r="3.4" fill="#ff8f6b" ${ink(1.3)}/><circle cx="48" cy="36" r="3.4" fill="#ff8f6b" ${ink(1.3)}/>`,
  `<path d="M8 80Q0 78 4 68Q4 58 16 60Q22 48 35 54Q48 50 51 62Q64 62 61 73Q62 80 54 80z" fill="#66c17a" ${ink(2)}/><circle cx="20" cy="68" r="3" fill="#fff3c4"/><circle cx="36" cy="63" r="3" fill="#fff3c4"/><circle cx="49" cy="71" r="3" fill="#fff3c4"/>`,
  `<path d="M20 80V62M34 80V54M48 80V64" stroke="#3f9360" stroke-width="2.6"/>${[[20, 60, '#e98ab0'], [34, 51, '#ffd257'], [48, 62, '#9aa4f0']].map(([x, y, c]) => `<g ${ink(1.3)} fill="${c}"><circle cx="${x - 4}" cy="${y}" r="4"/><circle cx="${x + 4}" cy="${y}" r="4"/><circle cx="${x}" cy="${y - 4}" r="4"/><circle cx="${x}" cy="${y + 4}" r="4"/></g><circle cx="${x}" cy="${y}" r="2.6" fill="#fff8e0"/>`).join('')}`,
  // меден град: къща, зъбно колело, тръба
  `<path d="M10 80V38h44v42z" fill="#e8c194" ${ink(2)}/><path d="M4 40L32 12 60 40z" fill="#4f9f95" ${ink(2)}/><path d="M42 24V8h8v24z" fill="#b8634e" ${ink(1.7)}/><path d="M26 80V62q6-8 12 0v18z" fill="#7a4a36" ${ink(1.7)}/><circle cx="32" cy="46" r="6.4" fill="#ffe08a" ${ink(1.7)}/><path d="M32 40v12M26 46h12" ${ink(1.2)}/>`,
  `<g transform="translate(32 54)">${Array.from({ length: 8 }, (_, i) => `<path d="M-5-26h10l2 8h-14z" fill="#e2a04c" ${ink(1.7)} transform="rotate(${i * 45})"/>`).join('')}<circle r="20" fill="#e2a04c" ${ink(2)}/><circle r="11" fill="#b8763a" ${ink(1.6)}/><circle r="4.4" fill="#ffd28a" ${ink(1.4)}/></g>`,
  `<path d="M18 80V44h20v36z" fill="#58a89d" ${ink(2)}/><path d="M13 36h30v10H13z" fill="#7cc7bb" ${ink(2)}/><path d="M20 30q-4-8 4-12q-2-8 7-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  // кристали: кристал, гъби, лампа-камък
  `<path d="M14 80L6 52 16 38 26 54 24 80z" fill="#a97cf0" ${ink(1.8)}/><path d="M24 80L20 34 34 10 46 34 42 80z" fill="#6fdde0" ${ink(2)}/><path d="M34 10L30 36 32 80H24L20 34z" fill="#c4f7f3"/><path d="M40 80L42 56 52 44 60 58 54 80z" fill="#ef8fc0" ${ink(1.8)}/>`,
  `<path d="M16 80q2-10 0-18h7q-1 8 1 18zM38 80q2-20 0-32h8q-1 14 2 32z" fill="#e7e2ff" ${ink(1.6)}/><path d="M6 64q12-20 27 0z" fill="#7fe0c8" ${ink(1.8)}/><path d="M26 50q15-26 33 0z" fill="#9d86f2" ${ink(1.8)}/><circle cx="38" cy="42" r="2.6" fill="#fff"/><circle cx="47" cy="43" r="2" fill="#fff"/>`,
  `<path d="M8 80q0-14 12-16q4-12 16-8q12-4 16 8q8 4 6 16z" fill="#6a63ac" ${ink(2)}/><path d="M22 74l5-9 5 9zM36 70l4-8 4 8z" fill="#8ff0ea"/>`,
  // фар: бъчва с писма, знаме, саксия
  `<path d="M14 80Q8 62 14 46h34q6 16 0 34z" fill="#a8703f" ${ink(2)}/><path d="M11 56h40M11 70h40" ${ink(2.4)}/><path d="M18 46l4-12 12 4-2 8zM32 46l6-10 9 6-2 4z" fill="#fff4dc" ${ink(1.5)}/>`,
  `<path d="M30 80V12h4v68z" fill="#8a5a3b" ${ink(1.6)}/><path d="M34 14q12 8 26 2l-6 11 6 11q-14 5-26-2z" fill="#ffc93f" ${ink(1.8)}/><path d="M42 21h9v7h-9z" fill="#fff" ${ink(1.2)}/>`,
  `<path d="M20 80l-4-18h32l-4 18z" fill="#d97a4d" ${ink(1.8)}/><path d="M32 62Q20 58 16 44Q30 46 32 62Q30 40 36 30Q44 44 32 62Q40 48 52 48Q48 60 32 62z" fill="#6cbf82" ${ink(1.7)}/>`
]
add('deco', 64, 80, deco)

/* ───────────── Сглобяване ───────────── */
const W = 1024; let x = 0; let y = 0; let rowH = 0
const map = {}; const parts = []
for (const s of sprites.sort((a, b) => b.h - a.h)) {
  map[s.name] = { w: s.w, h: s.h, f: [] }
  for (const f of s.frames) {
    if (x + s.w + 2 > W) { x = 0; y += rowH + 2; rowH = 0 }
    parts.push(`<svg x="${x}" y="${y}" width="${s.w}" height="${s.h}" viewBox="0 0 ${s.w} ${s.h}" overflow="hidden">${f}</svg>`)
    map[s.name].f.push([x, y]); x += s.w + 2; rowH = Math.max(rowH, s.h)
  }
}
const H = y + rowH
const svg = (w, h, body, vb = `0 0 ${w} ${h}`) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`)
await sharp(svg(W * SCALE, H * SCALE, parts.join(''), `0 0 ${W} ${H}`)).png({ compressionLevel: 9 }).toFile(join(OUT, 'sprites.png'))
writeFileSync(join(OUT, 'sprites.json'), JSON.stringify({ scale: SCALE, sprites: map }))

// Портрети за разказа + предмети за интерфейса
const art = { iskra: ['4 -2 48 48', hero(SKINS.coral, { eye: 'open' })], iskra_happy: ['4 -2 48 48', hero(SKINS.coral, { eye: 'happy', mouth: 'open' })], pip: ['0 0 32 32', pip(0)], hush: ['17 4 120 120', hush(0)], keeper: ['8 -1 50 50', keeper(0)] }
for (const [n, [vb, s]] of Object.entries(art)) await sharp(svg(240, 240, s, vb)).png().toFile(join(OUT, `portrait-${n}.png`))
for (const id of Object.keys(SKINS)) await sharp(svg(224, 264, hero(SKINS[id], { arm: 14, eye: 'open' }), '0 -5 56 66')).png().toFile(join(OUT, `skin-${id}.png`))
for (const [n, i] of [['bead', 0], ['page', 0], ['heart', 0]]) { const s = sprites.find((q) => q.name === n); await sharp(svg(96, 96 * s.h / s.w | 0, s.frames[i], `0 0 ${s.w} ${s.h}`)).png().toFile(join(OUT, `icon-${n}.png`)) }
console.log('атлас', W * SCALE, 'x', H * SCALE, '·', parts.length, 'кадъра')
