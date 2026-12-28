// Нивата се описват с малък „строител“. Координатите са в плочки (1 = 32 px), y расте надолу.
// Предметите „стоят“ върху ред y, т.е. land(0,10,…) и puff(5,10) са на една повърхност.
const T = 32

function builder (w, h) {
  const L = { w, h, grid: new Uint8Array(w * h), start: null, box: { x: 0, y: 0 }, lamps: [], beads: [], pages: [], hearts: [], enemies: [], thorns: [], springs: [], rafts: [], crumbles: [], winds: [], signs: [], decos: [] }
  const put = (x, y, v) => { if (x >= 0 && x < w && y >= 0 && y < h) L.grid[y * w + x] = v }
  const c = (x) => x * T + 16
  const b = {
    start: (x, y) => { L.start = { x: c(x), y: y * T } },
    land: (x, y, n, d = 3) => { for (let j = 0; j < d; j++) for (let i = 0; i < n; i++) put(x + i, y + j, 1) }, // остров
    cloud: (x, y, n = 3) => { for (let i = 0; i < n; i++) put(x + i, y, 2) }, // облак: минава се отдолу
    beads: (x, y, n = 3, dy = 0) => { for (let i = 0; i < n; i++) L.beads.push({ x: c(x + i), y: c(y) + i * dy * T }) },
    arc: (x, y, n = 5, k = 1.4) => { for (let i = 0; i < n; i++) L.beads.push({ x: c(x + i), y: c(y) - Math.sin(Math.PI * (i + 0.5) / n) * k * T }) },
    lamp: (x, y) => L.lamps.push({ x: c(x), y: y * T }),
    box: (x, y) => { L.box = { x: c(x), y: y * T } },
    page: (x, y) => L.pages.push({ x: c(x), y: c(y) }),
    heart: (x, y) => L.hearts.push({ x: c(x), y: c(y) }),
    puff: (x, y) => L.enemies.push({ kind: 'puff', x: c(x), y: y * T, rx: 0, ry: 0 }),
    hop: (x, y, r = 2) => L.enemies.push({ kind: 'hop', x: c(x), y: y * T, rx: r * T, ry: 0 }),
    moth: (x, y, rx = 2, ry = 0.6, sp = 1) => L.enemies.push({ kind: 'moth', x: c(x), y: c(y), rx: rx * T, ry: ry * T, sp }),
    thorn: (x, y, n = 1) => { for (let i = 0; i < n; i++) L.thorns.push({ x: (x + i) * T, y: y * T }) },
    spring: (x, y) => L.springs.push({ x: c(x), y: y * T }),
    raft: (x, y, dx, dy, time = 5, ph = 0) => L.rafts.push({ x0: x * T, y0: y * T, dx: dx * T, dy: dy * T, T: time, ph }),
    crumble: (x, y, n = 1) => { for (let i = 0; i < n; i++) L.crumbles.push({ x: (x + i) * T, y: y * T }) },
    wind: (x, y, n, hh) => L.winds.push({ x: x * T, y: y * T, w: n * T, h: hh * T }),
    sign: (x, y, key) => L.signs.push({ x: c(x), y: y * T, key }),
    deco: (y, ...list) => { for (const [x, i] of list) L.decos.push({ x: c(x), y: y * T, i }) },
    boss: (x, y) => { L.boss = { x: c(x), y: y * T } }
  }
  return [L, b]
}

export const LEVELS = [
  { id: 1, world: 0, name: 'Първа пратка', w: 114, h: 14, build (b) {
    b.start(2, 10); b.land(0, 10, 16, 4); b.sign(4, 10, 'move'); b.beads(7, 9, 5); b.deco(10, [1, 0], [6, 2], [14, 1])
    b.arc(16, 8, 3); b.land(19, 10, 10, 4); b.lamp(23, 10); b.deco(10, [20, 2], [27, 1])
    b.sign(26, 10, 'jump'); b.land(29, 8, 8, 6); b.beads(30, 7, 4); b.deco(8, [32, 0]); b.sign(35, 8, 'glide')
    b.arc(37, 7, 5); b.land(42, 9, 15, 5); b.sign(44, 9, 'light'); b.puff(51, 9); b.lamp(55, 9); b.deco(9, [46, 1], [48, 2])
    b.cloud(58, 7, 3); b.beads(58, 6, 3); b.cloud(62, 5, 3); b.beads(62, 4, 3); b.cloud(66, 3, 3); b.page(67, 2)
    b.land(70, 10, 14, 4); b.puff(74, 10); b.puff(80, 10); b.beads(72, 9, 3); b.beads(77, 8, 3); b.deco(10, [71, 1], [82, 0])
    b.arc(84, 8, 4); b.land(88, 9, 7, 5); b.heart(91, 8); b.arc(95, 7, 3); b.land(98, 8, 16, 6); b.lamp(101, 8); b.deco(8, [99, 2], [105, 0], [112, 1]); b.beads(103, 7, 4); b.box(109, 8)
  } },
  { id: 2, world: 0, name: 'Салове над облаците', w: 122, h: 14, build (b) {
    b.start(2, 10); b.land(0, 10, 11, 4); b.beads(5, 9, 4); b.deco(10, [1, 1], [8, 0]); b.sign(9, 10, 'raft')
    b.raft(11, 10, 5, 0, 5); b.arc(12, 8, 6); b.land(20, 10, 9, 4); b.lamp(23, 10); b.puff(27, 10); b.deco(10, [21, 2])
    b.spring(28, 10); b.cloud(31, 5, 4); b.beads(31, 4, 4); b.cloud(37, 5, 4); b.beads(37, 4, 4); b.moth(36, 3.5, 3)
    b.land(42, 8, 10, 6); b.hop(47, 8); b.beads(44, 7, 5); b.deco(8, [43, 1], [50, 2]); b.sign(43, 8, 'hop')
    b.raft(53, 8, 0, -4, 5); b.cloud(57, 4, 3); b.page(58, 2); b.beads(57, 3, 1); b.raft(61, 4, 5, 3, 6); b.beads(62, 4, 5)
    b.land(70, 9, 16, 5); b.lamp(73, 9); b.puff(77, 9); b.hop(82, 9); b.beads(76, 8, 4); b.deco(9, [71, 0], [80, 1]); b.thorn(85, 9)
    b.arc(86, 7, 6); b.land(90, 8, 6, 3); b.heart(93, 7); b.raft(97, 8, 4, 0, 4.5); b.arc(97, 7, 6); b.land(105, 9, 17, 5)
    b.puff(110, 9); b.lamp(113, 9); b.beads(107, 8, 4); b.box(118, 9); b.deco(9, [106, 2], [115, 0], [121, 1])
  } },
  { id: 3, world: 0, name: 'Вятърната кула', w: 44, h: 42, build (b) {
    b.start(3, 38); b.land(0, 38, 18, 4); b.beads(6, 37, 4); b.deco(38, [1, 0], [11, 2]); b.sign(12, 38, 'wind')
    b.wind(18, 27, 4, 15); b.beads(19, 35, 2); b.beads(19, 32, 2); b.beads(19, 29, 2)
    b.land(22, 29, 12, 3); b.lamp(25, 29); b.puff(30, 29); b.deco(29, [23, 1], [32, 0]); b.beads(27, 28, 4)
    b.land(36, 32, 8, 10); b.beads(37, 31, 4); b.heart(42, 31); b.deco(32, [40, 2]); b.spring(38, 32)
    b.cloud(37, 25, 4); b.cloud(32, 23, 4); b.beads(32, 22, 4); b.moth(30, 21, 3)
    b.land(16, 22, 13, 3); b.lamp(24, 22); b.hop(19, 22); b.beads(18, 21, 4); b.deco(22, [27, 1])
    b.wind(11, 11, 4, 14); b.beads(12, 19, 2); b.beads(12, 16, 2); b.beads(12, 13, 2); b.land(0, 20, 9, 3); b.page(2, 19); b.beads(4, 19, 3); b.deco(20, [1, 0])
    b.land(16, 13, 10, 3); b.puff(21, 13); b.beads(18, 12, 4); b.deco(13, [24, 2]); b.raft(27, 13, 4, -2, 5); b.beads(29, 10, 3)
    b.land(35, 11, 9, 3); b.lamp(37, 11); b.box(41, 11); b.deco(11, [39, 1])
  } },
  { id: 4, world: 1, name: 'Меденият пазар', w: 124, h: 15, build (b) {
    b.start(2, 11); b.land(0, 11, 12, 4); b.deco(11, [1, 3], [7, 4]); b.beads(5, 10, 4); b.sign(9, 11, 'crumble')
    b.crumble(13, 10, 2); b.crumble(16, 9, 2); b.crumble(19, 8, 2); b.beads(13, 9, 2); b.beads(16, 8, 2); b.beads(19, 7, 2)
    b.land(22, 9, 13, 6); b.lamp(25, 9); b.hop(30, 9); b.beads(27, 8, 4); b.deco(9, [23, 5], [33, 3])
    b.land(37, 11, 10, 4); b.thorn(41, 11, 2); b.arc(39, 9, 5); b.puff(45, 11); b.deco(11, [38, 4])
    b.land(47, 9, 3, 6); b.land(50, 7, 3, 8); b.land(53, 5, 4, 10); b.beads(47, 8, 3); b.beads(50, 6, 3); b.heart(54, 4)
    b.raft(58, 5, 5, 0, 5); b.arc(58, 4, 7); b.cloud(61, 1.0, 3); b.raft(56.5, 3, 0, 0, 5); b.page(62, 0)
    b.land(67, 8, 12, 7); b.lamp(70, 8); b.puff(73, 8); b.puff(77, 8); b.beads(72, 7, 5); b.deco(8, [68, 3], [75, 5])
    b.crumble(80, 8, 2); b.crumble(83, 8, 2); b.crumble(86, 8, 2); b.moth(84, 5.5, 3); b.beads(80, 7, 2); b.beads(83, 7, 2); b.beads(86, 7, 2)
    b.land(89, 9, 9, 6); b.hop(94, 9); b.spring(97, 9); b.cloud(99, 4, 4); b.beads(99, 3, 4)
    b.land(105, 9, 19, 6); b.lamp(108, 9); b.hop(113, 9); b.beads(110, 8, 5); b.box(120, 9); b.deco(9, [106, 4], [116, 3], [122, 5])
  } },
  { id: 5, world: 1, name: 'Зъбчатият мост', w: 132, h: 15, build (b) {
    b.start(2, 10); b.land(0, 10, 10, 5); b.deco(10, [1, 5], [6, 4]); b.beads(4, 9, 4)
    b.raft(10, 10, 4, -2, 4.5); b.raft(18, 8, 0, 3, 4); b.arc(12, 6, 7); b.land(22, 9, 9, 6); b.lamp(25, 9); b.hop(28, 9); b.deco(9, [23, 3])
    b.thorn(31, 14, 8); b.crumble(32, 9); b.crumble(34, 8); b.crumble(36, 9); b.crumble(38, 8); b.beads(32, 8, 1); b.beads(34, 7, 1); b.beads(36, 8, 1); b.beads(38, 7, 1)
    b.land(40, 9, 14, 6); b.thorn(44, 9, 2); b.thorn(49, 9, 2); b.puff(47, 9); b.arc(43, 7, 4); b.arc(48, 7, 4); b.deco(9, [41, 5], [52, 4])
    b.raft(55, 9, 0, -6, 5.5); b.land(59, 3, 7, 3); b.page(64, 2); b.beads(60, 2, 3); b.moth(63, 1, 2)
    b.land(59, 10, 12, 5); b.lamp(66, 10); b.hop(69, 10); b.beads(61, 9, 4); b.deco(10, [60, 3])
    b.raft(72, 10, 5, 0, 4); b.moth(76, 7, 2.5); b.arc(72, 8, 7); b.land(81, 9, 4, 6); b.spring(83, 9); b.land(86, 4, 8, 3); b.puff(90, 4); b.beads(87, 3, 6)
    b.heart(93, 3); b.arc(94, 5, 6); b.land(101, 9, 10, 6); b.hop(106, 9); b.thorn(110, 9); b.beads(102, 8, 4); b.deco(9, [103, 5])
    b.crumble(112, 8, 2); b.crumble(115, 7, 2); b.beads(112, 7, 2); b.beads(115, 6, 2); b.land(118, 8, 14, 7); b.lamp(121, 8); b.box(128, 8); b.deco(8, [119, 4], [124, 3]); b.beads(123, 7, 3)
  } },
  { id: 6, world: 1, name: 'В сърцето на часовника', w: 40, h: 46, build (b) {
    b.start(3, 42); b.land(0, 42, 40, 4); b.beads(6, 41, 4); b.puff(14, 42); b.hop(23, 42); b.deco(42, [1, 3], [9, 4], [18, 5], [31, 4], [37, 3]); b.beads(26, 41, 4)
    b.spring(35, 42); b.land(27, 36, 6, 2); b.lamp(29, 36); b.beads(28, 35, 1); b.beads(31, 35, 2); b.cloud(34, 35, 4)
    b.raft(20, 36, 3, -3, 5); b.beads(20, 33, 4); b.land(9, 33, 9, 2); b.puff(13, 33); b.beads(10, 32, 5); b.deco(33, [16, 5])
    b.land(0, 34, 6, 2); b.page(2, 33); b.beads(4, 33, 2)
    b.crumble(6, 31, 2); b.crumble(3, 29, 2); b.crumble(6, 27, 2); b.beads(6, 30, 2); b.beads(3, 28, 2); b.beads(6, 26, 2)
    b.land(10, 26, 12, 2); b.thorn(15, 26, 2); b.lamp(20, 26); b.arc(13, 24, 5); b.deco(26, [11, 4]); b.moth(16, 22.5, 3)
    b.raft(23, 25, 5, 0, 4.5); b.beads(24, 23, 5); b.land(32, 24, 8, 2); b.heart(38, 23); b.spring(36, 24); b.deco(24, [33, 5])
    b.cloud(29, 17, 5); b.beads(29, 16, 5); b.raft(22, 16, 3, 0, 4); b.moth(24, 13.5, 2); b.land(10, 15, 11, 2); b.hop(15, 15, 3); b.beads(12, 14, 5); b.deco(15, [11, 3])
    b.raft(6, 15, 0, -5, 5); b.beads(7, 12, 3, -1); b.land(10, 9, 16, 2); b.lamp(13, 9); b.beads(15, 8, 4); b.box(22, 9); b.deco(9, [18, 4], [24, 5])
  } },
  { id: 7, world: 2, name: 'Гъбената галерия', w: 122, h: 16, build (b) {
    b.start(2, 11); b.land(0, 11, 12, 5); b.deco(11, [1, 6], [8, 7]); b.beads(5, 10, 4); b.spring(11, 11)
    b.cloud(13, 5, 4); b.beads(13, 4, 4); b.moth(18, 5, 2); b.land(20, 8, 10, 8); b.lamp(23, 8); b.puff(27, 8); b.deco(8, [21, 8], [29, 6])
    b.thorn(30, 15, 9); b.land(30, 15, 9, 1); b.arc(30, 6, 7, 1); b.cloud(33, 8, 2); b.land(39, 8, 9, 8); b.hop(44, 8); b.beads(41, 7, 4); b.deco(8, [40, 7])
    b.wind(48, 2, 4, 14); b.beads(49, 9, 2); b.beads(49, 6, 2); b.beads(49, 3, 2); b.land(53, 4, 8, 3); b.page(59, 3); b.puff(56, 4); b.beads(54, 3, 3)
    b.land(53, 11, 14, 5); b.lamp(60, 11); b.moth(64, 8, 2); b.beads(55, 10, 4); b.deco(11, [54, 6], [65, 8])
    b.crumble(68, 10, 2); b.crumble(71, 9, 2); b.crumble(74, 8, 2); b.beads(68, 9, 2); b.beads(71, 8, 2); b.beads(74, 7, 2)
    b.land(77, 8, 11, 8); b.thorn(81, 8, 3); b.arc(80, 6, 5); b.hop(86, 8); b.deco(8, [78, 7]); b.heart(79, 7)
    b.spring(88, 13); b.land(88, 13, 3, 3); b.cloud(92, 7, 4); b.beads(92, 6, 4); b.moth(98, 6, 2.5); b.arc(96, 6, 6)
    b.land(103, 9, 19, 7); b.lamp(106, 9); b.puff(110, 9); b.hop(114, 9); b.beads(108, 8, 5); b.box(118, 9); b.deco(9, [104, 8], [112, 6], [121, 7])
  } },
  { id: 8, world: 2, name: 'Кладенецът на шепота', w: 48, h: 46, build (b) {
    b.start(4, 6); b.land(0, 6, 12, 3); b.beads(6, 5, 4); b.deco(6, [1, 6], [10, 7]); b.sign(9, 6, 'down')
    b.beads(13, 8, 3, 1); b.land(17, 13, 10, 3); b.lamp(20, 13); b.puff(24, 13); b.deco(13, [18, 8])
    b.land(30, 10, 8, 3); b.beads(31, 9, 4); b.moth(28, 9, 2); b.page(45, 7); b.wind(40, 6, 4, 14); b.beads(41, 14, 2); b.beads(41, 11, 2); b.land(44, 9, 4, 3)
    b.land(36, 20, 12, 3); b.hop(42, 20); b.beads(38, 19, 4); b.deco(20, [46, 6]); b.thorn(37, 20)
    b.crumble(33, 21, 2); b.crumble(30, 22, 2); b.crumble(27, 23, 2); b.beads(33, 20, 2); b.beads(30, 21, 2); b.beads(27, 22, 2)
    b.land(12, 24, 14, 3); b.lamp(20, 24); b.puff(16, 24); b.moth(18, 21, 4); b.beads(14, 23, 4); b.deco(24, [13, 7], [24, 8]); b.heart(13, 23)
    b.land(0, 30, 9, 3); b.beads(2, 29, 5); b.hop(4, 30); b.deco(30, [1, 6]); b.beads(9, 27, 3, -1)
    b.raft(10, 32, 5, 2, 5); b.beads(11, 31, 4); b.land(20, 35, 8, 3); b.thorn(23, 35, 2); b.arc(21, 33, 5); b.deco(35, [27, 7])
    b.land(26, 40, 22, 6); b.lamp(32, 40); b.puff(35, 40); b.hop(39, 40); b.beads(34, 39, 6); b.box(44, 40); b.deco(40, [28, 6], [37, 8], [47, 7])
  } },
  { id: 9, world: 2, name: 'Последният мост', w: 142, h: 16, build (b) {
    b.start(2, 11); b.land(0, 11, 10, 5); b.beads(4, 10, 4); b.deco(11, [1, 7], [8, 6])
    b.crumble(11, 10, 3); b.crumble(16, 9, 3); b.moth(15, 6.5, 2.5); b.beads(11, 9, 3); b.beads(16, 8, 3)
    b.land(20, 9, 11, 7); b.lamp(23, 9); b.thorn(26, 9); b.hop(29, 9); b.beads(24, 7, 5); b.deco(9, [21, 8])
    b.raft(32, 9, 4, -3, 4.5); b.raft(41, 6, 4, 3, 4.5, 0.5); b.moth(39, 5, 2, 1.2); b.arc(33, 5, 6); b.arc(41, 5, 5)
    b.land(49, 9, 9, 7); b.puff(52, 9); b.puff(55, 9); b.heart(56, 8); b.beads(50, 8, 5); b.deco(9, [57, 6])
    b.wind(58, 1, 5, 15); b.beads(59, 9, 3); b.beads(59, 6, 3); b.beads(59, 3, 3); b.moth(61, 7.5, 2); b.land(64, 4, 12, 3); b.lamp(67, 4); b.hop(72, 4); b.beads(69, 3, 4); b.deco(4, [65, 7], [75, 8])
    b.land(64, 12, 5, 4); b.page(65, 11); b.beads(67, 11, 2); b.wind(69, 7, 3, 9); b.wind(76, 1, 2, 15)
    b.cloud(79, 5, 3); b.cloud(84, 7, 3); b.cloud(89, 9, 3); b.beads(79, 4, 3); b.beads(84, 6, 3); b.beads(89, 8, 3); b.moth(87, 4.5, 2)
    b.land(94, 11, 10, 5); b.thorn(97, 11, 2); b.puff(102, 11); b.arc(96, 9, 4); b.spring(103, 11); b.land(106, 6, 7, 3); b.hop(110, 6); b.beads(107, 5, 5)
    b.crumble(114, 7, 2); b.crumble(117, 8, 2); b.crumble(120, 9, 2); b.beads(114, 6, 2); b.beads(117, 7, 2); b.beads(120, 8, 2)
    b.land(123, 10, 19, 6); b.lamp(126, 10); b.hop(131, 10); b.puff(134, 10); b.beads(128, 9, 5); b.box(138, 10); b.deco(10, [124, 6], [136, 7], [141, 8])
  } },
  { id: 10, world: 3, name: 'Върхът на фара', w: 32, h: 16, build (b) {
    b.start(4, 13); b.land(0, 13, 32, 3); b.cloud(3, 9, 4); b.cloud(14, 8, 4); b.cloud(25, 9, 4); b.beads(3, 8, 4); b.beads(14, 7, 4); b.beads(25, 8, 4)
    b.lamp(1, 13); b.lamp(16, 13); b.lamp(30, 13); b.deco(13, [6, 9], [11, 11], [21, 10], [26, 9]); b.box(19, 13); b.page(16, 5); b.spring(9, 13); b.spring(22, 13)
    b.heart(5, 8); b.heart(26, 8); b.boss(16, 4.5); b.sign(5, 13, 'boss')
  } }
]

export function buildLevel (id) {
  const def = LEVELS.find((l) => l.id === id)
  const [L, b] = builder(def.w, def.h)
  def.build(b)
  return Object.assign(L, { id, world: def.world, name: def.name })
}
