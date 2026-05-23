// Chill ambient sound system using Web Audio API
let ctx: AudioContext | null = null

function getCtx() {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function play(fn: (c: AudioContext) => void) {
  try { fn(getCtx()) } catch { /* ignore */ }
}

// Soft chime — crear nota
export function soundCreate() {
  play(c => {
    const freqs = [523, 659, 784]
    freqs.forEach((freq, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = c.currentTime + i * 0.08
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
      osc.start(t)
      osc.stop(t + 0.5)
    })
  })
}

// Soft tap — click botón
export function soundTap() {
  play(c => {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.connect(gain)
    gain.connect(c.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(400, c.currentTime)
    osc.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.06)
    gain.gain.setValueAtTime(0.08, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08)
    osc.start(c.currentTime)
    osc.stop(c.currentTime + 0.08)
  })
}

// Whoosh suave — borrar
export function soundDelete() {
  play(c => {
    const bufferSize = c.sampleRate * 0.2
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const src = c.createBufferSource()
    src.buffer = buffer
    const filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(800, c.currentTime)
    filter.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.2)
    filter.Q.value = 0.5
    const gain = c.createGain()
    gain.gain.setValueAtTime(0.06, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2)
    src.connect(filter)
    filter.connect(gain)
    gain.connect(c.destination)
    src.start(c.currentTime)
    src.stop(c.currentTime + 0.2)
  })
}

// Ping suave — guardar / notificación
export function soundSave() {
  play(c => {
    [440, 880].forEach((freq, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = c.currentTime + i * 0.1
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.1, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
      osc.start(t)
      osc.stop(t + 0.6)
    })
  })
}
