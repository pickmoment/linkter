// Paper friction, creases and impacts are short bands of noise. The center
// frequency sweeps with each stroke as the sheet flexes and settles.
const durations = [0, 0.48, 0.34, 0.86, 0.45, 0.25]

export function renderPaper(id, rate) {
  const samples = new Float32Array(Math.ceil(durations[id] * rate))

  // Band-pass filter driven by noise. Times are seconds, frequencies are Hz.
  function stroke(start, length, from, to, strength, attack = 0.32, q = 1.1) {
    const offset = Math.round(start * rate)
    const size = Math.round(length * rate)
    let x = 0,
      y = 0,
      previous = 0,
      older = 0
    let a,
      b,
      c,
      grain = 1
    for (let i = 0; i < size && offset + i < samples.length; i++) {
      const t = i / size
      if (i % 32 === 0) {
        const hz = Math.min(rate * 0.44, from + (to - from) * t)
        const angle = (2 * Math.PI * hz) / rate
        const alpha = Math.sin(angle) / (2 * q)
        a = alpha / (1 + alpha)
        b = (2 * Math.cos(angle)) / (1 + alpha)
        c = (1 - alpha) / (1 + alpha)
        grain = 0.65 * grain + 0.35 * (0.4 + Math.random() * 1.2)
      }
      const noise = Math.random() * 2 - 1
      const value = a * (noise - older) + b * x - c * y
      older = previous
      previous = noise
      y = x
      x = value
      const edge = t < attack ? t / attack : (1 - t) / (1 - attack)
      samples[offset + i] += strength * grain * value * edge * edge
    }
  }

  // Small, uneven bursts give a crease a dry crackling edge.
  function creases(start, span, count, strength) {
    for (let i = 0; i < count; i++) {
      const at = start + span * Math.random()
      const hz = 1200 + Math.random() * 4700
      stroke(
        at,
        0.006 + Math.random() * 0.024,
        hz,
        hz * 0.55,
        strength * (0.25 + Math.random()),
        0.06,
        1.8,
      )
    }
  }

  switch (id) {
    case 1: // Writing paper rubbing twice
      stroke(0, 0.2, 1150, 3600, 0.64, 0.42)
      stroke(0.14, 0.34, 2700, 580, 1, 0.4)
      creases(0.06, 0.26, 11, 0.5)
      break
    case 2: // A thin, light sheet brushing past
      stroke(0, 0.34, 2900, 6700, 0.65, 0.57)
      stroke(0.07, 0.21, 1200, 3100, 0.42, 0.52)
      creases(0.12, 0.1, 5, 0.22)
      break
    case 3: // Two folds releasing, followed by the paper flattening
      stroke(0, 0.34, 800, 3200, 0.76, 0.5)
      creases(0.08, 0.16, 24, 0.94)
      stroke(0.26, 0.42, 1900, 550, 1.2, 0.44)
      creases(0.39, 0.16, 32, 1)
      stroke(0.51, 0.2, 420, 175, 2.1, 0.09)
      stroke(0.56, 0.3, 2100, 920, 0.55)
      break
    case 4: // A page lifted by its edge, flexing, then landing
      stroke(0, 0.12, 3300, 900, 0.58, 0.18)
      stroke(0.04, 0.32, 1600, 280, 1.45, 0.54)
      stroke(0.11, 0.19, 520, 175, 1.9, 0.49, 2)
      creases(0.28, 0.06, 7, 0.52)
      stroke(0.3, 0.15, 1100, 330, 1.2, 0.08)
      break
    case 5: // Stiff card stock sliding and landing flat
      stroke(0, 0.19, 850, 490, 1.3, 0.46)
      stroke(0.03, 0.12, 2400, 1200, 0.32)
      stroke(0.135, 0.115, 310, 125, 3.4, 0.05, 1.6)
      stroke(0.137, 0.048, 1450, 580, 1.05, 0.05)
      stroke(0.179, 0.07, 420, 190, 0.72, 0.09)
      break
  }

  // Keep perceived levels close across noise textures and sample rates.
  let energy = 0,
    peak = 0
  for (const s of samples) {
    energy += s * s
    peak = Math.max(peak, Math.abs(s))
  }
  const gain = Math.min(0.018 / Math.sqrt(energy / samples.length), 0.26 / peak)
  for (let i = 0; i < samples.length; i++) samples[i] *= gain
  return samples
}
