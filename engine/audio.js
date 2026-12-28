export class AudioFX {
  constructor() {
    this.muted = false
  }
  start() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      this.master.gain.value = this.muted ? 0 : 0.54
      this.master.connect(c.destination)
      const buf = (this.noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)),
        a = buf.getChannelData(0)
      let v = 0
      for (let i = 0; i < a.length; i++) {
        v = (v + 0.087 * (Math.random() * 2 - 1)) * 0.98
        a[i] = v
      }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  mute() {
    this.muted = !this.muted
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.54, this.ctx.currentTime, 0.025)
  }
  stop() {
    if (this.ctx) {
      this.ctx.close()
      this.ctx = null
    }
  }
  tone(hz, time = 0.18, delay = 0, volume = 0.22, type = 'sine', end = hz) {
    const c = this.ctx
    if (!c || this.muted) return
    const t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(end, t + time)
    g.gain.setValueAtTime(0.001, t)
    g.gain.linearRampToValueAtTime(volume, t + 0.013)
    g.gain.exponentialRampToValueAtTime(0.001, t + time)
    o.connect(g).connect(this.master)
    o.start(t)
    o.stop(t + time + 0.01)
  }
  rush(time, vol = 1, back = false) {
    const c = this.ctx
    if (!c || this.muted) return
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime
    n.buffer = this.noise
    n.loop = true
    f.type = 'lowpass'
    f.frequency.setValueAtTime(back ? 1750 : 180, t)
    f.frequency.exponentialRampToValueAtTime(back ? 150 : 2700, t + time)
    g.gain.setValueAtTime(0.001, t)
    g.gain.linearRampToValueAtTime(vol, t + time * (back ? 0.77 : 0.21))
    g.gain.exponentialRampToValueAtTime(0.001, t + time)
    n.connect(f).connect(g).connect(this.master)
    n.start(t)
    n.stop(t + time)
  }
  play(event, big = false) {
    const chord = (a, gap = 0.07) => a.forEach((n, i) => this.tone(n, 0.45, i * gap))
    switch (event) {
      case 'buy':
        this.rush(0.28, 0.86)
        this.tone(155, 0.21, 0, 0.46, 'triangle', 51)
        chord([523, 659, 784, 1046])
        break
      case 'ready':
        chord([659, 988])
        break
      case 'count':
        this.tone(440, 0.22)
        if (big) this.tone(82, 0.85, 0, 0.62, 'triangle', 39)
        break
      case 'lift':
        this.tone(880, 0.46)
        this.rush(5.4, big ? 1.56 : 1.08)
        this.tone(97, 2.3, 0, 0.43, 'triangle', 28)
        break
      case 'collect':
        chord([392, 494, 587, 784, 988, 1175, 1568], 0.048)
        break
      case 'return':
        this.rush(3.18, 1, true)
        break
      case 'land':
        this.tone(126, 0.42, 0, 0.58, 'triangle', 33)
        chord([659, 784, 1046, 1318])
        break
      case 'win':
        chord([392, 523, 659, 784, 1046, 784, 1046, 1318, 1568, 2093], 0.14)
        break
    }
  }
}
