import { renderPaper } from './paper-sound.js'

let context, active
const buffers = new Map()

function synthesize(ctx, id) {
  const samples = renderPaper(id, ctx.sampleRate)
  const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate)
  buffer.copyToChannel(samples, 0)
  return buffer
}

export function stopSound() {
  if (!active) return
  active.gain.setTargetAtTime(0, context.currentTime, 0.006)
  active = undefined
}

export function playSound(id) {
  stopSound()
  if (!id) return
  try {
    context ??= new AudioContext()
    if (context.state !== 'running') context.resume().catch(() => {})
    if (!buffers.has(id)) buffers.set(id, synthesize(context, id))
    const source = context.createBufferSource()
    source.buffer = buffers.get(id)
    // Vary successive turns slightly without rebuilding the audio buffer.
    source.playbackRate.value = 0.97 + Math.random() * 0.06
    const output = context.createGain()
    source.connect(output).connect(context.destination)
    source.onended = () => {
      output.disconnect()
      if (active === output) active = undefined
    }
    active = output
    source.start()
  } catch {
    // A browser that blocks audio must still let the recipient read the letter.
  }
}
