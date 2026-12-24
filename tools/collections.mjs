import { createCanvas, loadImage, Path2D } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Use the local reproductions listed in tools/paintings.md. No network calls at build time.
const sourceDir = process.argv[2]
if (!sourceDir) throw Error('Pass the folder of original paintings. See tools/paintings.md.')
const outputDir = process.argv[3] ?? 'src/art/prints'
// The crop is specified as x, y and width in a fixed coordinate system for each source.
// The fourth value is the reference width. The printed area is always 4:5.
const crops = {
  moonlit: [236, 69, 188, 430],
  wrestlers: [139, 130, 153, 357.2],
  school: [11, 86, 166, 366.45],
  tiger: [23, 15, 222, 259],
  butterfly: [11, 9, 277, 388],
  inwang: [82, 0, 199.5, 430],
  starry: [22, 11, 177, 310],
  scream: [11, 27, 211, 250],
  lisa: [37, 13, 132, 208],
  pearl: [48, 25, 180, 256],
  wave: [34, 9, 152, 310],
  sunflowers: [0, 9, 236, 236],
  kiss: [69, 2, 156, 309],
  lilies: [76, 12, 175, 310],
  gleaners: [39, -44, 238, 310],
  shell: [31, 3, 184, 310],
  reply: [44, 94, 143, 245],
  vincent: [6, 6, 233, 245],
}
const size = 2
for (const [id, [left, top, width, ref]] of Object.entries(crops)) {
  const image = await loadImage(join(sourceDir, id + '.jpg'))
  const canvas = createCanvas(240 * size, 300 * size)
  const c = canvas.getContext('2d')
  c.imageSmoothingQuality = 'high'
  c.scale(size, size)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const ratio = image.width / ref
  // Extend the empty sky and stubble at the edges to keep all three gleaners.
  if (id === 'gleaners') {
    c.save()
    c.scale(1, -1)
    const sky = (-top * 240) / width
    c.drawImage(image, left * ratio, 0, width * ratio, -top * ratio, 0, -sky, 240, sky)
    const ground = ((image.height / ratio - top) * 240) / width
    c.drawImage(
      image,
      left * ratio,
      image.height - 25 * ratio,
      width * ratio,
      25 * ratio,
      0,
      -ground - 25,
      240,
      25,
    )
    c.restore()
  }
  c.drawImage(image, left * ratio, top * ratio, width * ratio, width * ratio * 1.25, 0, 0, 240, 300)
  if (id === 'moonlit') {
    // Reintroduce the crescent on the left of the original horizontal composition.
    const moon = createCanvas(144, 120),
      ctx = moon.getContext('2d')
    ctx.drawImage(image, 91 * ratio, 57 * ratio, 58 * ratio, 48 * ratio, 0, 0, 144, 120)
    const mask = ctx.createRadialGradient(72, 60, 31, 72, 60, 61)
    mask.addColorStop(0, 'black')
    mask.addColorStop(1, 'transparent')
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, 144, 120)
    c.drawImage(moon, 29, 6, 72, 60)
  }
  // Strengthen small-scale ink strokes without replacing the paper tone.
  const contrast =
    {
      moonlit: 1.35,
      school: 1.42,
      wrestlers: 1.2,
      inwang: 1.17,
      butterfly: 1.14,
      scream: 1.26,
      gleaners: 1.06,
    }[id] ?? 1
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    for (let ch = 0; ch < 3; ch++)
      pixels.data[i + ch] = 175 + (pixels.data[i + ch] - 175) * contrast
  }
  simplify(pixels, id)
  c.putImageData(pixels, 0, 0)
  // Let the underlying paper and brushwork show through the added details.
  c.globalAlpha = 0.96
  decorate(c, id)
  const print = createCanvas(320, 400)
  const target = print.getContext('2d')
  target.imageSmoothingQuality = 'high'
  target.drawImage(canvas, 0, 0, 320, 400)
  writeFileSync(join(outputDir, 'stamp-' + id + '.webp'), print.toBuffer('image/webp', 88))
}
// Smooth small variations within a stroke but keep edges like eyes and ink outlines.
function simplify({ data, width, height }, id) {
  const ink = ['moonlit', 'school', 'wrestlers', 'tiger', 'butterfly', 'inwang', 'wave'].includes(
    id,
  )
  const original = data.slice()
  const portrait = ['scream', 'lisa', 'pearl', 'kiss', 'shell', 'reply'].includes(id)
  const range = portrait ? 26 : ink ? 32 : 39
  for (const step of [1, 2, 3]) {
    const src = data.slice()
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4
        let sum = 0,
          r = 0,
          g = 0,
          b = 0
        for (let dy = -2; dy <= 2; dy++) {
          const cy = y + dy * step
          if (cy < 0 || cy >= height) continue
          for (let dx = -2; dx <= 2; dx++) {
            const cx = x + dx * step
            if (cx < 0 || cx >= width) continue
            const j = (cy * width + cx) * 4
            const spatial = 6 - dx * dx - dy * dy
            if (spatial <= 0) continue
            const distance =
              Math.abs(src[i] - src[j]) +
              Math.abs(src[i + 1] - src[j + 1]) +
              Math.abs(src[i + 2] - src[j + 2])
            const weight = (1 - distance / (3 * range)) * spatial
            if (weight <= 0) continue
            sum += weight
            r += src[j] * weight
            g += src[j + 1] * weight
            b += src[j + 2] * weight
          }
        }
        data[i] = r / sum
        data[i + 1] = g / sum
        data[i + 2] = b / sum
      }
    }
  }
  // Give areas of similar value a shared ink tone without splitting RGB into false colours.
  const interval = ink ? 26 : 32
  const amount = ink ? 0.44 : portrait ? 0.54 : 0.64
  for (let i = 0; i < data.length; i += 4) {
    const luma = 0.3 * data[i] + 0.58 * data[i + 1] + 0.12 * data[i + 2]
    const tone = Math.round(luma / interval) * interval
    const value = (tone * amount + luma * (1 - amount)) * 0.94 + 12
    const saturation = ink ? 1.18 : 1.12
    data[i] = value + (data[i] - luma) * saturation + 4
    data[i + 1] = value + (data[i + 1] - luma) * saturation
    data[i + 2] = value + (data[i + 2] - luma) * saturation + 11 - luma * 0.08
    for (let k = i; k < i + 3; k++) data[k] = 0.7 * data[k] + 0.3 * original[k]
  }
}
function decorate(c, id) {
  function path(color, d, width = 0) {
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke(new Path2D(d))
    } else {
      c.fillStyle = color
      c.fill(new Path2D(d))
    }
  }
  function dot(color, x, y, r, ry = r) {
    c.beginPath()
    c.ellipse(x, y, r, ry, 0, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  function at(x, y, s, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(s, s)
    draw()
    c.restore()
  }
  function heart(x, y, s, a = 0, color = '#ba3227') {
    at(x, y, s, a, () => path(color, 'M0 10 C-23 -4 -7 -15 0 -6 C8 -16 20 -5 0 10'))
  }
  function glint(x, y, r) {
    at(x, y, r / 10, 0, () => path('#fff8c8', 'M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10'))
  }
  const red = '#a33220',
    ink = '#282820',
    ivory = '#fff4cf'
  // A small original 心 mark, not a reproduction of any artist’s seal.
  function seal(x, y) {
    at(x, y, 1, -0.04, () => {
      c.globalAlpha = 0.86
      path(red, 'M-11 -11 L10 -10.7 L11 11 L-10 10.6Z')
      path(ivory, 'M-8 -8.5 L8.5 -8.2 L8.4 8 L-8.3 8.5Z', 0.8)
      path(ivory, 'M-5 -1 Q-5 2 -6 3 M-3 -2 Q-4 6 1 5 Q5 5 4 2 M-1 -6 L2 -3 M4 -2 L6 1', 1.65)
    })
  }
  if (id === 'moonlit') {
    seal(19, 24)
    dot('#db493e70', 87, 123, 5, 3.5)
    dot('#db493e70', 179, 77, 4.5, 3)
    path(
      '#b22d23',
      'M71 154 Q78 174 114 192 C87 171 109 160 116 174 C124 160 143 173 114 192 Q132 207 178 200',
      2.25,
    )
  } else if (id === 'wrestlers') {
    seal(217, 26)
    at(211, 65, 1.2, -0.61, () => {
      path('#6e4c31', 'M-15 0 Q-8 2 4 -3 L11 -3 Q18 4 9 6 L-9 7 Q-16 6 -15 0Z')
      path('#d1ae78', 'M-12 3 Q0 6 12 1', 1.7)
    })
    path('#674a3e', 'M196 74 l-11 10 M204 75 l-9 14 M211 75 l-5 8', 1.9)
  } else if (id === 'school') {
    seal(19, 22)
    path(
      '#b83020',
      'M58 217 C43 191 95 191 89 215 C80 231 50 218 56 204 M90 191 l6 -7 M95 195 l8 -3',
      2.85,
    )
  } else if (id === 'tiger') {
    seal(214, 36)
    heart(82, 98, 0.96, -0.22, '#b32321')
    dot(ivory, 137, 144, 2.6)
    dot(ivory, 180, 135, 2.6)
  } else if (id === 'butterfly') {
    seal(21, 24)
    c.setLineDash([2, 5])
    path(
      '#593821',
      'M112 59 C147 85 121 99 101 113 C57 81 88 71 101 87 C115 67 142 86 101 113 Q86 125 71 116',
      2.1,
    )
  } else if (id === 'inwang') {
    seal(218, 33)
    // One tiny scarlet umbrella in the mist.
    at(62, 224, 0.88, -0.07, () => {
      path(ink, 'M-5 14 L-7 29 L-15 37 L-18 36 M-2 19 L7 35 L12 36', 2.7)
      path('#282a26', 'M-10 4 Q-7 -2 2 4 Q1 16 12 28 L-11 31 Q-15 25 -10 4')
      path('#e6decb', 'M-6 7 L1 7 Q0 19 8 25 L-8 29 L-4 17 L-13 24Z')
      path(ink, 'M0 -19 L1 18 L-4 9 M-2 16 L-1 25', 1.5)
      path('#a32a1c', 'M-25 4 Q-4 -28 26 5 Q13 0 0 5 Q-16 0 -25 4Z')
      path('#eb4b23', 'M-13 3 Q-7 -10 -1 -12 Q7 -6 10 2Z')
    })
  } else if (id === 'starry') {
    path('#ffe391', 'M201 43 Q163 42 125 66 Q152 46 201 43')
    path('#fff2ac', 'M124 53 Q126 65 138 65 Q125 67 124 80 Q121 66 109 65 Q122 63 124 53')
    glint(146, 68, 6)
    glint(156, 60, 4)
  } else if (id === 'scream') {
    for (const x of [129, 144]) {
      dot('#fde5ac', x, 166, 4.6, 5)
      dot(ink, x + 1, 165, 2.5)
    }
    dot('#39291e', 137, 184, 3.5, 6)
    at(174, 131, 1.13, 0.36, () => {
      path('#ffdc88', 'M-3 -12 L4 -13 L1 5 L-2 5Z')
      dot('#ffdc88', 0, 12, 3)
    })
  } else if (id === 'lisa') {
    dot('#dd522f62', 80, 129, 8, 4.5)
    dot('#dd522f62', 124, 128, 10, 5)
    path('#dbb35fa1', 'M61 252 Q71 276 86 281 Q126 274 146 246', 1.6)
    at(86, 284, 1.12, 0.1, () => {
      heart(0, 0, 1.15, 0, '#daaa5e')
      heart(0, 0, 0.87, 0, '#88261d')
      dot('#fff2ad', -4, -3, 1.6)
    })
  } else if (id === 'pearl') {
    heart(149, 188, 1.16, -0.17, '#ac9880')
    heart(149, 186, 0.94, -0.17, '#fff2cb')
    glint(138, 177, 7.5)
  } else if (id === 'wave') {
    at(203, 210, 0.96, -0.1, () => {
      dot('#d49a25', 0, 1, 17, 9)
      dot('#ffca39', -9, -9, 10)
      dot('#cb5124', -19, -7, 6, 2.5)
      dot(ink, -12, -11, 2)
      path('#ffcb39', 'M-5 0 Q3 4 10 -2 Q8 9 -5 4Z')
      path('#fff8dd', 'M-24 5 q8 -5 16 0 t16 0 t16 0', 3)
    })
  } else if (id === 'sunflowers') {
    at(126, 122, 1, -0.14, () => {
      path(ink, 'M-25 -4 H24', 3)
      for (const x of [-10, 10]) {
        dot(ink, x, 0, 9, 8)
        path('#fdd46b', `M${x - 5} 0 l4 -4`, 1.8)
      }
      path(ink, 'M-7 12 Q1 20 8 10', 2.5)
    })
  } else if (id === 'kiss') {
    path('#5e4939', 'M175 51 Q172 55 175 59 M175 69 Q172 74 176 78', 1.4)
    dot('#e7765277', 165, 75, 3, 5)
    heart(203, 40, 0.98, 0.22, '#b42d23')
    heart(213, 23, 0.55, -0.26, '#c93720')
  } else if (id === 'lilies') {
    at(146, 149, 1.15, 0, () => {
      dot('#678958', 0, 1, 15, 9)
      for (const x of [-9, 9]) {
        dot('#60754c', x, -6, 7)
        dot('#eee4ba', x, -6, 5)
        dot(ink, x - 1, -5, 2.5)
      }
      path('#344421', 'M-7 2 Q-2 7 7 2', 1.8)
      path('#c2d2bd', 'M-26 7 Q0 10 24 6', 2)
    })
  } else if (id === 'gleaners') {
    heart(24, 220, 0.84, -0.36, '#c24220')
    heart(83, 236, 0.95, 0.23, '#db5631')
    heart(138, 219, 0.61, -0.4, '#e07b31')
  } else if (id === 'shell') {
    at(161, 65, 1.16, 0.5, () => {
      path('#e39165', 'M-5 9 Q-25 -13 -7 -12 Q-1 -20 6 -12 Q23 -11 5 9Z')
      for (let j = -2; j <= 2; j++) path('#ffe2bc', `M0 8 L${6 * j} ${-14 + Math.abs(j) * 3}`, 3)
      dot(ivory, 0, 9, 4)
    })
  } else if (id === 'reply') {
    for (const x of [111, 133]) {
      dot('#f4dfab', x, 121, 7, 7.5)
      dot('#3f4538', x + 3, 119, 3.6)
    }
    for (let i = 0; i < 3; i++) dot('#ffe8a8', 180 + i * 13, 91 - i * 2, 4)
  } else if (id === 'vincent') {
    at(179, 103, 1.12, 0.24, () => {
      path('#566333', 'M5 -6 Q0 10 -18 29', 3)
      path('#46704b', 'M-8 17 Q-4 8 9 15 Q3 21 -8 17')
      for (let i = 0; i < 9; i++)
        at(0, 0, 1, (2 * Math.PI * i) / 9, () => dot(i % 2 ? '#f2a11f' : '#ffca26', 0, 10, 3.8, 6))
      dot('#783f13', 0, 0, 7)
    })
  }
}
