import { defaultMotion } from '../catalog.js'

// The first extension byte keeps the high bit of the style in bit 0.
// Indices 0..71 are original v3 designs, 72..95 are motion only,
// 96..120 carry a second byte for sound and/or design.
export function encodeOptions({ parts, motion = defaultMotion }, top) {
  const design = parts && (parts.print * 4 + parts.frame) * 3 + parts.ruling
  const movement = motion.open + 5 * motion.turn
  const sound = motion.openSound + 6 * motion.turnSound
  if (!movement && !sound) return parts ? [(design << 1) | top] : []
  if (!sound && !parts) return [((71 + movement) << 1) | top]
  const first = ((96 + movement) << 1) | top
  if (!parts) return [first, sound]
  return sound ? [first, 128 + sound, design] : [first, 36 + design]
}

export function decodeOptions(body) {
  let offset = 1
  const read = () => {
    if (offset >= body.length) throw Error('Missing option')
    return body[offset++]
  }
  const index = read() >> 1
  if (index > 120) throw Error('Invalid extension')
  const options = {}
  let design
  if (index < 72) design = index
  else {
    const movement = index < 96 ? index - 71 : index - 96
    let sound = 0
    if (index >= 96) {
      const tag = read()
      if (tag >= 129 && tag <= 163) {
        sound = tag - 128
        design = read()
      } else if (tag >= 36 && tag < 108 && movement) design = tag - 36
      else if (tag > 0 && tag < 36) sound = tag
      else throw Error('Invalid sound or design')
    }
    options.motion = {
      open: movement % 5,
      turn: Math.floor(movement / 5),
      openSound: sound % 6,
      turnSound: Math.floor(sound / 6),
    }
  }
  if (design !== undefined) {
    options.parts = {
      print: Math.floor(design / 12),
      frame: Math.floor(design / 3) % 4,
      ruling: design % 3,
    }
  }
  return { options, offset }
}
