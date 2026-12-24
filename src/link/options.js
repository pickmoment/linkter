import { defaultMotion } from '../catalog.js'

// Extensions 127 (stamps 0..15) and 126 (16..31). The ten header bits store
// PPPPP SSSS D (paper, low stamp bits, custom design). Next come the extension
// index, M (motion present), FFFF EEEE, [design], [movement, sound].
const expanded = 127
export function needsExpansion({ paper, stamp, effect, parts }) {
  return paper >= 20 || stamp >= 5 || effect >= 3 || parts?.print >= 6
}

export function encodeExpanded({ stamp, font, effect, parts, motion = defaultMotion }) {
  const movement = motion.open + 5 * motion.turn
  const sound = motion.openSound + 6 * motion.turnSound
  const extra = [(expanded - (stamp >> 4)) << 1, (font << 4) | effect]
  if (parts) extra.push(designId(parts))
  if (movement || sound) {
    extra[0] |= 1
    extra.push(movement, sound)
  }
  return extra
}
function designId({ print, frame, ruling }) {
  return (print * 4 + frame) * 3 + ruling
}

// The first extension byte keeps the high bit of the style in bit 0.
// Indices 0..71 are original v3 designs, 72..95 are motion only,
// 96..120 carry a second byte for sound and/or design.
export function encodeOptions({ parts, motion = defaultMotion }, top) {
  const design = parts && designId(parts)
  const movement = motion.open + 5 * motion.turn
  const sound = motion.openSound + 6 * motion.turnSound
  if (!movement && !sound) return parts ? [(design << 1) | top] : []
  if (!sound && !parts) return [((71 + movement) << 1) | top]
  const first = ((96 + movement) << 1) | top
  if (!parts) return [first, sound]
  return sound ? [first, 128 + sound, design] : [first, 36 + design]
}

export function decodeOptions(body, headerStyle) {
  let offset = 1
  const read = () => {
    if (offset >= body.length) throw Error('Missing option')
    return body[offset++]
  }
  const index = read() >> 1
  const options = {}
  let design,
    movement,
    sound = 0
  if (index >= expanded - 1) {
    const typography = read()
    options.paper = 8 + (headerStyle >> 5)
    options.stamp = ((expanded - index) << 4) | ((headerStyle >> 1) & 15)
    options.font = typography >> 4
    options.effect = typography & 15
    if (headerStyle & 1) design = read()
    if (body[1] & 1) {
      movement = read()
      sound = read()
    }
  } else if (index > 120) throw Error('Invalid extension')
  else if (index < 72) design = index
  else {
    movement = index < 96 ? index - 71 : index - 96
    if (index >= 96) {
      const tag = read()
      if (tag >= 129 && tag <= 163) {
        sound = tag - 128
        design = read()
        if (design >= 72) throw Error('Invalid v3 design')
      } else if (tag >= 36 && tag < 108 && movement) design = tag - 36
      else if (tag > 0 && tag < 36) sound = tag
      else throw Error('Invalid sound or design')
    }
  }
  if (movement !== undefined) {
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
