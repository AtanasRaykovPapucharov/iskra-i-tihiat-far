// Кой говори, какво се купува и кои са марките. Самите текстове са в src/i18n.
const I = 'iskra'; const P = 'pip'; const K = 'keeper'; const H = 'hush'
export const STORY = { 1: [P, I, P, I, P], 4: [I, P, H, I], 7: [P, I, P, I], 10: [H, I, H, P], end: [K, I, K, K, P, 'iskra_happy', K] }
export const SHOP = [{ id: 'hearts', icon: ['heart', 0], cost: [80, 160] }, { id: 'magnet', icon: ['bead', 0], cost: [60, 140] }, { id: 'light', icon: ['pip', 0], cost: [70, 150] }]
export const SKINS = [{ id: 'coral', cost: 0 }, { id: 'mint', cost: 60 }, { id: 'plum', cost: 90 }, { id: 'sun', cost: 120 }]
export const STAMPS = [
  { id: 'first', art: ['mailbox', 1], bg: '#ffd98a' }, { id: 'garden', art: ['deco', 0], bg: '#bfe8f2' }, { id: 'copper', art: ['deco', 3], bg: '#ffd0a3' }, { id: 'crystal', art: ['deco', 6], bg: '#d3c8ff' },
  { id: 'keeper', art: ['keeper', 0], bg: '#ffe9a8' }, { id: 'pages5', art: ['page', 1], bg: '#c8f1e2' }, { id: 'pages10', art: ['page', 0], bg: '#ffc9b8' }, { id: 'lit25', art: ['puff_lit', 0], bg: '#e3f3b8' },
  { id: 'beads400', art: ['bead', 0], bg: '#9fd6e8' }, { id: 'clean', art: ['heart', 0], bg: '#ffd3dc' }, { id: 'stars15', art: ['moth_lit', 0], bg: '#ffe2f0' }, { id: 'stars30', art: ['hero_coral', 17], bg: '#ffe08a' }
]
