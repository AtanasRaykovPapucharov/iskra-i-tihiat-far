// Бот за финала: само стреля и отскача. Доказва, че последното ниво може да се мине.
import { Engine } from '../src/game/engine.js'
let wins = 0, time = 0, faints = 0
for (let r = 0; r < 20; r++) {
  let done = false; const e = new Engine(10, { on: (n) => { if (n === 'win') done = true } })
  let i = 0; for (; i < 60 * 240 && !done; i++) { const h = e.hero, b = e.boss; const dx = b.x - h.x; const far = Math.abs(dx) > 200; const danger = e.balls.some((q) => Math.hypot(q.x - h.x, q.y - h.y + 20) < 90); e.step({ right: far ? dx > 0 : i % 50 < 4 && dx > 0, left: far ? dx < 0 : i % 50 < 4 && dx < 0, fire: true, jump: danger && i % 40 < 20 }) }
  if (done) { wins++; time += i / 60; faints += e.stats.faints }
}
console.log(`Финал: ${wins}/20 победи, средно ${(time / wins).toFixed(0)} сек, припадания ${(faints / wins).toFixed(1)}`)
process.exit(wins ? 0 : 1)
