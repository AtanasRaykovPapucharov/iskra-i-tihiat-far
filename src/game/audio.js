// Звук и музика изцяло със WebAudio. Музиката „се връща“ заедно със светлината: всеки фенер добавя инструмент.
let ac = null; let master, musicBus, sfxBus; let timer = null; let layers = 0; let song = null; let beat = 0; let nextT = 0
const cfg = { music: true, sfx: true }
const SONGS = [
  { bpm: 104, root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 5, 7, 5], wave: 'triangle' },
  { bpm: 116, root: 57, scale: [0, 2, 3, 7, 9], chords: [0, 3, 5, 7], wave: 'square' },
  { bpm: 88, root: 62, scale: [0, 3, 5, 7, 10], chords: [0, -2, 3, 5], wave: 'sine' },
  { bpm: 128, root: 57, scale: [0, 2, 3, 5, 7, 8], chords: [0, -4, 3, -2], wave: 'triangle' }
]
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

export function unlock () {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination)
      musicBus = ac.createGain(); musicBus.gain.value = cfg.music ? 0.42 : 0; musicBus.connect(master)
      sfxBus = ac.createGain(); sfxBus.gain.value = cfg.sfx ? 0.8 : 0; sfxBus.connect(master)
    }
    if (ac.state === 'suspended') ac.resume()
  } catch { ac = null }
}
export function setAudio (o) { Object.assign(cfg, o); if (ac) { musicBus.gain.value = cfg.music ? 0.42 : 0; sfxBus.gain.value = cfg.sfx ? 0.8 : 0 } }

function note (bus, type, f, t, d, v, f2) {
  if (!ac) return
  const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.03)
}
export function sfx (n) {
  if (!ac || !cfg.sfx) return
  const t = ac.currentTime; const N = (...a) => note(sfxBus, ...a)
  const run = (list, type = 'triangle', gap = 0.07, v = 0.2) => list.forEach((m, i) => N(type, hz(m), t + i * gap, 0.24, v))
  const map = {
    jump: () => N('sine', 300, t, 0.16, 0.2, 620), land: () => N('sine', 150, t, 0.07, 0.16, 80), glide: () => N('sine', 520, t, 0.25, 0.06, 760),
    spring: () => N('triangle', 220, t, 0.3, 0.26, 980), fire: () => N('triangle', 900, t, 0.12, 0.12, 1500), bead: () => { N('sine', hz(84), t, 0.1, 0.15); N('sine', hz(91), t + 0.05, 0.16, 0.13) },
    lit: () => run([72, 76, 79, 84]), stomp: () => N('square', 260, t, 0.1, 0.09, 120), hurt: () => N('sawtooth', 330, t, 0.28, 0.14, 90), faint: () => run([67, 63, 60, 55], 'triangle', 0.13),
    lamp: () => run([60, 67, 72, 76, 79, 84], 'sine', 0.08, 0.26), page: () => run([79, 83, 86, 91], 'sine', 0.1), heart: () => run([72, 77, 81]), open: () => run([67, 72, 76, 79, 84, 88], 'triangle', 0.09),
    mail: () => run([72, 76, 79, 84, 79, 84, 88, 91], 'triangle', 0.1, 0.24), crumble: () => N('square', 110, t, 0.12, 0.06, 60), ball: () => N('sine', 240, t, 0.3, 0.12, 110), bosshit: () => N('triangle', 500, t, 0.2, 0.22, 180),
    click: () => N('sine', 660, t, 0.06, 0.12, 880), buy: () => run([76, 79, 84, 88], 'sine', 0.06), star: () => run([84, 91], 'sine', 0.06, 0.25)
  }
  map[n]?.()
}
export function music (world, on = 0) {
  layers = on; const s = SONGS[world]
  if (song === s && timer) return
  stopMusic(); song = s; beat = 0
  let seed = 7 + world * 31; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let d = 2
  s.mel = Array.from({ length: 64 }, (_, i) => { if (i % 2 && r() < 0.55) return null; if (i % 16 > 13) return null; d = Math.max(0, Math.min(7, d + Math.floor(r() * 5) - 2)); return d }) // оригинална мелодия по зададено зърно
  for (let i = 32; i < 44; i++) s.mel[i] = s.mel[i - 32]
  timer = setInterval(tick, 60)
}
export function setLayers (n) { layers = n }
export function stopMusic () { clearInterval(timer); timer = null; song = null }
function tick () {
  if (!ac || !song || ac.state !== 'running') return
  if (nextT < ac.currentTime) nextT = ac.currentTime + 0.06
  const st = 60 / song.bpm / 2
  while (nextT < ac.currentTime + 0.2) {
    const i = beat % 64; const ch = song.chords[Math.floor(beat / 8) % 4]; const deg = (k) => song.root + song.scale[k % song.scale.length] + 12 * Math.floor(k / song.scale.length)
    if (i % 8 === 0) for (const k of [0, 7]) note(musicBus, 'sine', hz(song.root - 12 + ch + k), nextT, st * 8, 0.13)
    if (layers >= 1 && song.mel[i] !== null) note(musicBus, song.wave, hz(deg(song.mel[i]) + 12), nextT, st * 1.9, song.wave === 'square' ? 0.055 : 0.17)
    if (layers >= 2 && i % 2 === 0) note(musicBus, 'triangle', hz(song.root - 24 + ch + (i % 8 === 6 ? 7 : 0)), nextT, st * 1.5, 0.25)
    if (layers >= 3) { note(musicBus, 'sine', hz(song.root + 12 + ch + [0, 7, 12, 7][i % 4]), nextT, st, 0.06); if (i % 4 === 2) note(musicBus, 'square', 2600, nextT, 0.03, 0.022, 900) }
    beat++; nextT += st
  }
}
