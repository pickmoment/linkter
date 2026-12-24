// Deterministic landscapes and botanical prints. Regenerate only when changing the artwork.
import { createCanvas, Path2D } from '@napi-rs/canvas'
import { writeFileSync, mkdirSync } from 'node:fs'
import { drawCards } from './cards.mjs'
const path = 'src/art/prints'
mkdirSync(path, { recursive: true })
let seed = 5241
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const jitter = () => random() - 0.5
const tau = Math.PI * 2
const W = 1440,
  H = 980
let canvas,
  c = createCanvas(1, 1).getContext('2d')
function start(color) {
  canvas = createCanvas(W, H)
  c = canvas.getContext('2d')
  fill(color)
}
function fill(color, x = 0, y = 0, w = W, h = H) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function gradient(y, end, ...colors) {
  const g = c.createLinearGradient(0, y, 0, end)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function oval(color, x, y, rx, ry = rx, angle = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, tau)
  c.fill()
}
function stroke(color, size, ...pts) {
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.strokeStyle = color
  c.lineWidth = size
  c.stroke()
}
function texture(name, amount = 1, quality = 86) {
  const { width: W, height: H } = canvas
  const data = c.getImageData(0, 0, W, H)
  const layers = [3, 11, 31, 70, 220].map((step) => {
    const width = Math.ceil(W / step) + 2
    const values = Float32Array.from({ length: width * (Math.ceil(H / step) + 2) }, jitter)
    return (x, y) => {
      x /= step
      y /= step
      const i = Math.floor(y) * width + Math.floor(x),
        a = x % 1,
        b = y % 1
      return (
        (values[i] * (1 - a) + values[i + 1] * a) * (1 - b) +
        (values[i + width] * (1 - a) + values[i + width + 1] * a) * b
      )
    }
  })
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      const shade =
        (jitter() * 28 +
          layers[0](x, y) * 13 +
          layers[1](x, y) * 9 +
          layers[2](x, y) * 8 +
          layers[3](x, y) * 6 +
          layers[4](x, y) * 5) *
        amount
      for (let k = 0; k < 3; k++) data.data[i + k] += shade
    }
  c.putImageData(data, 0, 0)
  writeFileSync(path + '/' + name + '.webp', canvas.toBuffer('image/webp', quality))
}
function pine(x, y, height, color) {
  stroke(color, height * 0.019, x, y, x, y - height)
  for (let j = 1; j <= 20; j++) {
    const t = j / 24,
      h = y - height * (1 - t),
      w = (0.2 + random() * 0.13) * t * height
    for (const side of [-1, 1]) {
      c.beginPath()
      c.moveTo(x, h - height * 0.12)
      for (let i = 0; i < 10; i++)
        c.lineTo(x + (side * i * w) / 10, h + (i * 0.004 + jitter() * 0.09) * height)
      c.lineTo(x, h)
      c.fillStyle = color
      c.fill()
    }
  }
}
function ridge(base, amp, color, forest = 0) {
  const points = []
  let drift = 0
  for (let x = 0; x < W; x++) {
    drift = drift * 0.975 + jitter() * amp * 0.055
    const y =
      base(x / W) +
      amp *
        (0.4 * Math.sin(x / 151 + (seed % 3)) + 0.16 * Math.sin(x / 47) + 0.07 * Math.sin(x / 15)) +
      drift
    points.push(y)
  }
  c.beginPath()
  c.moveTo(0, H)
  points.forEach((y, x) => c.lineTo(x, y))
  c.lineTo(W, H)
  c.fillStyle = color
  c.fill()
  if (forest)
    for (let x = 0; x < W; x += 1 + Math.floor(random() * forest * 0.2)) {
      pine(x, points[x] + 3, forest * (0.28 + random()), color)
    }
}
function birds(x, y, scale = 1, color = '#314b50') {
  for (const [a, b, s] of [
    [0, 0, 1],
    [38, -30, 0.75],
    [86, -38, 0.5],
    [92, -14, 0.4],
    [139, -24, 0.33],
  ]) {
    c.save()
    c.translate(x + a * scale, y + b * scale)
    c.rotate(jitter() * 0.6)
    c.scale(s * scale, s * scale)
    c.beginPath()
    c.moveTo(-19, -10)
    c.quadraticCurveTo(-5, -8, 0, 0)
    c.quadraticCurveTo(6, -10, 19, -9)
    c.quadraticCurveTo(5, -6, 0, 4)
    c.quadraticCurveTo(-7, -6, -19, -10)
    c.fillStyle = color
    c.fill()
    c.restore()
  }
}
function lake() {
  start(gradient(440, 880, '#fffaf0', '#f9e9ce', '#f0ded2'))
  oval('#e6a572', 361, 657, 56)
  for (let i = 0; i < 160; i++)
    oval('#fffcf326', random() * W, 590 + random() * 200, 100 * random(), random() * 7)
  ridge((t) => 676 + 86 * Math.sin(t * 3.7), 64, '#b8c7bf')
  ridge((t) => 691 + 105 * Math.sin(t * 4.8 - 0.3), 59, gradient(580, 850, '#83a7a4', '#e1e3d5'))
  ridge(
    (t) => 729 + 105 * Math.sin(t * 5.9 - 0.86),
    44,
    gradient(620, 870, '#589290', '#d2dcd0'),
    8,
  )
  ridge(
    (t) => 749 + 132 * Math.sin(t * 5.1 - 0.61),
    39,
    gradient(670, 890, '#3b7778', '#a2bfb1'),
    17,
  )
  fill(gradient(730, 874, '#fbf4dc00', '#fff8ddbb'), 0, 705, W, 200)
  const line = 859
  const reflection = createCanvas(W, H)
  reflection.getContext('2d').drawImage(canvas, 0, 0)
  fill(gradient(line, H, '#afc7c0', '#80a5a3'), 0, line)
  for (let y = line; y < H; y++) {
    c.globalAlpha = 0.72
    c.drawImage(reflection, 0, line - 1 - (y - line) * 1.34, W, 1, jitter() * 12, y, W, 1)
  }
  c.globalAlpha = 1
  for (let i = 0; i < 1700; i++) {
    const x = random() * W
    fill(
      x > 290 && x < 430 ? '#ffeecccc' : '#fefae96b',
      x,
      line + random() * 130,
      2 + random() * 60,
      random() * 2,
    )
  }
  ridge((t) => 905 + 440 * Math.sin(t * 2.9 - 0.34), 15, '#326367', 47)
  for (let i = 0; i < 50; i++) {
    const x = random() ** 2 * 340
    pine(x, 860 + x * 0.55, random() * 103 + 51, '#2e6060')
  }
  ridge((t) => 943 + 400 * Math.sin(t * 2.93 - 0.18), 18, '#214d50', 29)
  for (let i = 0; i < 21; i++) {
    const x = random() ** 2 * 172
    pine(x, 991, random() * 186 + 140, '#234e4e')
  }
  birds(485, 625, 1.15)
  texture('lake', 1.2)
}
function sail(x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  stroke('#434943', 2, 0, 0, 0, -160)
  for (const [offset, color] of [
    [-60, '#fff8e2'],
    [49, '#edb18d'],
  ]) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(Math.sign(offset) * 4, -156)
    c.quadraticCurveTo(offset * 0.7, -80, offset, -24)
    c.lineTo(Math.sign(offset) * 4, -29)
    c.fill()
  }
  stroke('#423939', 8, -50, -10, -34, 0, 36, 0, 48, -9, -50, -10)
  c.restore()
}
function coast() {
  start(gradient(376, 800, '#f3f6f1', '#b4d5dd', '#ffe7c6'))
  const line = 746
  ridge((t) => 674 + 310 * Math.sin(t * 1.8), 40, '#788e9b')
  fill(gradient(line, H, '#487e98', '#a0cdd0', '#ffe5c8'), 0, line)
  for (let i = 0; i < 4600; i++)
    oval(
      random() < 0.67 ? '#f8faf686' : '#24657d44',
      random() * W,
      line + random() * 245,
      2 + random() * 54,
      random() * 2,
    )
  sail(413, 806, 1.27)
  sail(670, 766, 0.38)
  birds(155, 570, 1.5)
  texture('coast')
}
function dusk() {
  start(gradient(0, H, '#172b44', '#244863', '#426782', '#b48e97', '#fac097'))
  for (let i = 0; i < 620; i++) oval('#fffbe6', random() * W, random() * 780, random() * 1.9)
  oval('#ffdda4', 305, 675, 78)
  ridge((t) => 745 + stagger(t), 89, '#54607b')
  ridge((t) => 851 + 80 * Math.sin(6 * t - 1), 70, '#334967', 19)
  ridge((t) => 933 + 110 * Math.sin(t * 3.8 - 0.43), 49, '#1b324c', 50)
  for (let i = 0; i < 50; i++) pine(random() ** 2 * 240, 985, random() * 250 + 28, '#142a44')
  texture('dusk', 0.95)
}
function stagger(t) {
  return 54 * Math.sin(t * 5)
}
function flower(x, y, s, color) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.rotate(jitter() * 1.2)
  for (let k = 0; k < 6; k++) {
    c.rotate(tau / 6)
    for (let j = 0; j < 12; j++) {
      oval(
        color + '35',
        jitter() * 13,
        -28 + jitter() * 9,
        21 + random() * 12,
        24 + random() * 13,
        jitter() * 0.36,
      )
    }
    for (let j = 0; j < 18; j++) stroke('#ffedbd44', 0.8, 0, 0, jitter() * 42, -35 - random() * 18)
  }
  oval('#552e29', 0, 0, 14)
  for (let j = 0; j < 62; j++) {
    const a = random() * tau,
      r = 9 + random() * 10
    stroke('#553126', 1, 0, 0, r * Math.cos(a), r * Math.sin(a))
    oval(random() < 0.5 ? '#fdca62' : '#482d28', r * Math.cos(a), r * Math.sin(a), 1 + random() * 2)
  }
  c.restore()
}
function branch(x, y, len, rot, olive) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(75, -len * 0.6, 0, -len)
  c.strokeStyle = '#728058'
  c.lineWidth = 3
  c.stroke()
  for (let i = 2; i < 13; i++) {
    const t = i / 13,
      d = i % 2 ? 1 : -1
    const angle = 1 + d * 0.55
    c.save()
    c.translate(150 * t * (1 - t), -len * t)
    c.rotate((d * angle) / 2)
    const h = (olive ? 106 : 65) * (0.52 + random() * 0.65)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-25, -h * 0.4, -17, -h * 0.7, 6, -h)
    c.quadraticCurveTo(33, -h * 0.49, 0, 0)
    c.fillStyle = ['#425e48bf', '#9a9e6acc', '#50614cdc', '#617d67d9'][i % 4]
    c.fill()
    stroke('#f4f0ccaa', 1, 0, 0, 5, -h * 0.85)
    c.restore()
    if (olive && i % 3 === 0) oval('#505348', 150 * t * (1 - t) - 15, -len * t, 11, 17, 0.3)
  }
  c.restore()
}
function botanical(olive) {
  start(olive ? '#f5f4e7' : '#fff4ee')
  for (let i = 0; i < 19; i++) {
    branch(random() * 320 - 50, H + 70, 145 + random() * 395, random() * 1.55 - 0.65, olive)
  }
  for (let i = 0; i < 6; i++) branch(W + 40, H + 40, random() * 200 + 60, -random() * 1.25, olive)
  if (!olive)
    for (const [x, y, s] of [
      [90, 640, 1.13],
      [245, 564, 1.45],
      [295, 777, 1.68],
      [164, 883, 1.24],
      [438, 683, 0.7],
      [492, 871, 0.94],
      [10, 795, 1.8],
      [1370, 953, 1.3],
      [390, 985, 0.94],
    ]) {
      stroke('#5f744a', 3, x, y, x + 38, H + 10)
      flower(x, y, s, random() > 0.4 ? '#d14734' : '#ed856c')
    }
  texture(olive ? 'olive' : 'poppy', 0.9)
}
lake()
coast()
dusk()
botanical(false)
botanical(true)
start('#fbf6e8')
texture('linen')

function shape(color, d, width = 0) {
  const outline = new Path2D(d)
  if (width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(outline)
  } else {
    c.fillStyle = color
    c.fill(outline)
  }
}
function place(x, y, size, draw, angle = 0) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.rotate(angle)
  draw()
  c.restore()
}
function blossom() {
  start(gradient(380, H, '#fff1f2', '#f9dbdb', '#f7c0bc'))
  ridge((t) => 820 + 42 * Math.sin(t * 6), 50, '#c4aabb')
  ridge((t) => 858 + 44 * Math.sin(t * 8), 20, '#9a899f')
  fill(gradient(862, H, '#e2bec6', '#f3d4d0'), 0, 862)
  for (let i = 0; i < 500; i++)
    oval('#fff6e9ae', random() * W, 862 + random() * 125, random() * 45, 1.3)
  // A curved bridge with its reflection.
  for (const sign of [1, -1]) {
    c.save()
    c.translate(970, 870)
    c.scale(1, sign)
    if (sign === -1) c.globalAlpha = 0.23
    shape('#9f4d54', 'M-230 5 Q0 -144 230 5 L210 5 Q0 -113 -210 5Z')
    shape('#b95154', 'M-230 -29 Q0 -180 230 -29', 6)
    for (let j = -7; j <= 7; j++) {
      const x = j * 32,
        y = 0.00142 * x * x - 68
      stroke('#924655', 6, x, y, x, y - 44)
      oval('#f5ba68', x, y - 44, 4)
    }
    c.restore()
  }
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) {
      c.translate(W, 260)
      c.scale(-0.56, 0.72)
    }
    shape(
      '#65424d',
      'M-10 988 Q111 814 73 628 L105 720 Q176 649 223 491 L214 580 Q340 538 528 586 Q296 566 201 621 Q130 761 124 841 Q247 701 400 711 Q207 746 96 985Z',
    )
    const colors = ['#ce647d', '#ec8898', '#f6a9b3', '#f9bfc9', '#fff1ed']
    for (let i = 0; i < 105; i++) {
      const x = random() * 670 - 110,
        y = 518 + random() * 206 + (x - 180) ** 2 / 1800
      if (x > 350 && y > 705) continue
      for (let j = 0; j < 75; j++) {
        const a = random() * tau,
          r = random() ** 0.5 * 65
        oval(
          colors[Math.min(4, Math.floor(random() * 3 + 1 - Math.sin(a)))] + 'c5',
          x + r * Math.cos(a),
          y + 0.66 * r * Math.sin(a),
          3 + random() * 11,
          3 + random() * 8,
          a,
        )
      }
    }
    c.restore()
  }
  for (let i = 0; i < 96; i++)
    oval(i % 2 ? '#f6939a' : '#fff3ea', random() * W, 564 + random() * 410, 8, 3, random() * tau)
  texture('blossom', 0.86, 78)
}
function meadow() {
  start(gradient(390, 823, '#e7f7f2', '#a5d9df', '#fff9de'))
  for (const [i, color] of [
    '#f69079',
    '#ffc469',
    '#ffea9a',
    '#8cc696',
    '#80b4d9',
    '#bf9dcd',
  ].entries()) {
    c.beginPath()
    c.arc(445, 875, 361 - i * 22, Math.PI, 2 * Math.PI)
    c.strokeStyle = color
    c.lineWidth = 23
    c.stroke()
  }
  for (let i = 0; i < 160; i++) {
    const x = random() * W
    oval('#fffff459', x, 685 + 44 * Math.sin(x / 93) + jitter() * 44, random() * 94, random() * 32)
  }
  birds(940, 636, 1.1, '#427276')
  ridge((t) => 735 + 64 * Math.sin(t * 7), 16, '#8cb3a0')
  ridge((t) => 826 - 110 * Math.sin(t * 4), 9, '#b5c874')
  for (let j = 0; j < 7; j++) {
    const x = 750 + j * 48
    pine(x, 832 - 110 * Math.sin((x / W) * 4), 62 + random() * 67, '#376e57')
  }
  ridge((t) => 808 + 68 * Math.sin(t * 5.5), 8, '#74a668')
  ridge((t) => 851 - 57 * Math.cos(t * 4.6), 6, gradient(780, H, '#92bd5d', '#477c54'))
  for (let i = 0; i < 2400; i++) {
    const x = random() * W,
      y = 858 - 57 * Math.cos((x / W) * 4.6) + random() * 205
    const s = (y - 760) / 90
    stroke(i % 3 ? '#cae48073' : '#185c4a66', 2, x, y, x + jitter() * 15, y - random() * 25 * s)
    if (i % 5) continue
    const color = ['#ffde59', '#ffffed', '#ff976e'][i % 3]
    for (let k = 0; k < 6; k++)
      oval(color, x + s * 3 * Math.cos(k), y + s * 3 * Math.sin(k), 2.3 * s)
    oval('#ec981c', x, y, 1.8 * s)
  }
  texture('meadow', 0.84, 78)
}
function sleepingCat() {
  c.lineCap = 'round'
  oval('#dd9255', 25, 7, 78, 51, 0.13)
  for (const x of [13, 36, 59]) shape('#ac5d39', `M${x} -39 q-3 22 10 25`, 7)
  shape('#ad623d', 'M88 18 Q108 66 -32 51', 26)
  shape('#f8dbaa', 'M-5 52 L-32 51', 26)
  oval('#fff0d9', -42, 44, 45, 13)
  shape(
    '#e49a55',
    'M-94 -6 L-94 -51 L-56 -28 Q-41 -30 -30 -26 L5 -49 L1 -2 Q21 49 -45 48 Q-111 49 -94 -6Z',
  )
  shape('#f4b9a1', 'M-88 -18 L-87 -39 L-68 -25 M-20 -23 L-2 -38 L-4 -12')
  shape('#fff1d8', 'M-94 20 Q-65 20 -49 -7 Q-30 18 1 18 Q-4 48 -46 48 Q-88 48 -94 20')
  for (const x of [-60, -48, -36]) stroke('#ac5d39', 5, x, -25, x, -15)
  shape('#563b34', 'M-80 4 q9 11 18 0 M-32 4 q9 11 18 0 M-54 22 q6 5 7 -3 q2 8 8 3', 3)
  oval('#b4574d', -47, 16, 5, 3)
  for (const x of [-86, -10])
    for (const j of [-1, 1])
      stroke('#754837', 1.5, x, 20 + j * 4, x + (x < -50 ? -24 : 24), 20 + j * 9)
}
function tea() {
  start('#fcf1df')
  fill('#d3967250', 0, 808)
  for (let i = 0; i < 18; i++) {
    fill('#bb615126', i * 86, 808, 39)
    fill('#bb615126', 0, 808 + i * 86, W, 39)
  }
  oval('#83472642', 584, 893, 533, 47)
  place(441, 754, 2.65, sleepingCat)
  place(853, 804, 1.34, () => {
    oval('#fff9e3', 0, 57, 120, 20)
    shape('#548483', 'M64 -29 C147 -56 140 26 54 29', 15)
    shape('#679f99', 'M-83 -46 Q-80 71 0 61 Q81 71 83 -46Z')
    oval('#fff8dd', 0, -46, 83, 16)
    oval('#894432', 0, -44, 75, 11)
    shape('#ffe6bf', 'M0 33 C-62 -7 -10 -23 0 -1 C14 -23 58 -7 0 33')
    for (const x of [-24, 7]) shape('#bc8a6347', `M${x} -79 c32 -45 -32 -39 4 -95`, 5)
  })
  for (let i = 0; i < 3; i++) {
    place(
      1090 + i * 66,
      868 - (i % 2) * 40,
      1,
      () => {
        oval('#b87742', 0, 6, 46, 23)
        oval('#e8ac62', 0, 0, 46, 23)
        for (let k = 0; k < 10; k++) oval('#83503c', jitter() * 62, jitter() * 25, 3, 2)
      },
      0.16,
    )
  }
  texture('tea', 0.82, 78)
}

function maple(color) {
  shape(
    color,
    'M0 -80 L13 -45 L28 -57 L21 -13 L48 -40 L51 -22 L78 -28 L67 -4 L82 1 L36 29 L47 43 L0 36 L-47 43 L-36 29 L-82 1 L-67 -4 L-78 -28 L-51 -22 L-48 -40 L-21 -13 L-28 -57 L-13 -45Z',
  )
  shape('#953f2e', 'M0 74 L0 -54 M-53 -14 L0 26 L53 -14', 3)
}
function autumn() {
  start(gradient(0, H, '#332c51', '#534065', '#a65964', '#ef9257'))
  for (let i = 0; i < 280; i++) oval('#ffefb1', random() * W, random() * H, random() * 2)
  oval('#ffc4743a', 658, 694, 183)
  oval('#ffcf7f57', 658, 694, 153)
  oval('#ffecac', 658, 694, 133)
  for (let i = 0; i < 74; i++)
    oval('#ffdda752', random() * W, 635 + random() * 154, random() * 128, random() * 6)
  ridge((t) => 721 + 117 * Math.sin(t * 3.8), 43, '#ad5853')
  ridge((t) => 777 + 113 * Math.sin(t * 5), 34, '#813c43')
  ridge((t) => 847 + 118 * Math.sin(t * 4.8), 27, '#542e47', 24)
  shape('#43273c', 'M-5 989 Q80 602 375 611 Q57 695 89 990Z')
  for (let i = 0; i < 155; i++) {
    const x = random() * 470 - 40
    place(
      x,
      527 + random() * 236 + x * 0.09,
      0.16 + random() * 0.49,
      () => maple(['#922e29', '#ce4233', '#ea692d', '#f7a337'][i % 4]),
      random() * tau,
    )
  }
  for (let j = 0; j < 24; j++) {
    const x = 940 + random() * 512,
      y = 723 + random() * 180
    shape('#efaa65', `M${x} ${y} q55 110 40 280`, 3)
    for (let i = 0; i < 68; i++) {
      const t = random()
      oval(
        '#ffd59095',
        x - 65 * t + jitter() * 22,
        y - 99 * t + 42 * t * t + jitter() * 17,
        2,
        11,
        -0.55 - t * 0.6,
      )
    }
  }
  texture('autumn', 0.87, 78)
}
function decoratedTree() {
  fill('#754931', -8, 45, 16, 37)
  for (let i = 0; i < 3; i++) {
    const y = 55 - i * 41,
      w = 71 - i * 13
    shape(['#184c45', '#276557', '#397e62'][i], `M-${w} ${y} Q0 ${y + 12} ${w} ${y} L0 ${y - 85}Z`)
    for (let j = -2; j <= 2; j++)
      oval(j % 2 ? '#fff0af' : '#e66545', w * j * 0.31, y - 7 - j * j * 2, 5)
  }
  shape(
    '#ffcd63',
    'M0 -127 L6 -115 L21 -114 L11 -103 L14 -89 L0 -96 L-14 -89 L-11 -103 L-21 -114 L-6 -115Z',
  )
}
function winter() {
  start(gradient(0, H, '#132638', '#20485a', '#567b93', '#eca79e'))
  ridge((t) => 672 + 68 * Math.sin(t * 3), 58, '#426381', 60)
  ridge((t) => 767 + 35 * Math.cos(t * 6), 18, '#223b52', 85)
  ridge((t) => 795 + 35 * Math.sin(t * 6), 9, '#b4c9de')
  for (const [x, y, s, color] of [
    [1120, 785, 0.8, '#8b443c'],
    [832, 804, 1, '#37576a'],
    [340, 837, 1.45, '#aa4939'],
  ]) {
    place(x, y, s, () => {
      fill(color, -66, -91, 132, 91)
      fill('#77483d', 30, -173, 20, 63)
      shape(color, 'M-70 -89 L0 -171 L70 -89Z')
      shape('#fff6e8', 'M-80 -85 L0 -176 L80 -85', 18)
      fill('#593e3d', -15, -51, 30, 51)
      for (const [u, v] of [
        [-43, -48],
        [43, -48],
        [0, -113],
      ]) {
        fill('#ffc25f40', u - 21, v - 25, 42, 50)
        fill('#ffe184', u - 12, v - 15, 24, 30)
        stroke('#904c39', 2, u, v - 15, u, v + 15)
        stroke('#904c39', 2, u - 12, v, u + 12, v)
      }
    })
  }
  ridge((t) => 854 + 44 * Math.sin(t * 7 + 2), 6, '#e4edf1')
  for (let i = 0; i < 16; i++) {
    const x = i % 2 ? W - random() * 230 : random() * 195
    pine(x, 942, 127 + random() * 286, '#173a45')
  }
  ridge((t) => 938 + 43 * Math.sin(t * 5), 7, '#b9d1e3')
  place(596, 798, 1.94, decoratedTree)
  for (let i = 0; i < 710; i++)
    oval('#fffce5ce', random() * W, random() * H, 0.5 + random() ** 3 * 5)
  texture('winter', 0.86, 78)
}
function crane() {
  shape('#302f39', 'M-46 25 L-104 49 L-55 20 L-103 37 L-32 4')
  shape('#becec9', 'M-12 11 Q-24 -71 -78 -69 Q-46 -43 -54 -4 L-38 30')
  shape('#fffafa', 'M-70 21 Q-61 -23 -9 1 Q25 19 46 -17 Q56 -37 75 -23 Q57 -20 48 -2 Q11 48 -70 21')
  shape('#272831', 'M8 9 Q44 -2 47 -22 Q59 -43 74 -23 Q55 -24 49 -3 Q37 18 8 9')
  shape('#f9f8e8', 'M-45 15 Q-85 -12 -66 -63 L-48 -53 L-56 -82 Q8 -71 8 10')
  shape(
    '#31353c',
    'M-45 11 Q-89 -10 -81 -71 L-64 -38 L-68 -90 L-47 -44 L-56 -96 L-28 -40 Q-52 -38 -45 11',
  )
  shape('#b96632', 'M69 -25 L105 -16 L67 -19')
  oval('#e13d2e', 61, -31, 9, 4)
  oval('#f6c151', 65, -26, 2)
}
function dawn() {
  start(gradient(390, 830, '#fff6e5', '#ffdbad', '#faa474'))
  oval('#e35235', 740, 683, 126)
  for (let i = 0; i < 110; i++)
    oval('#fff2cf6a', random() * W, 620 + random() * 222, random() * 134, random() * 5)
  place(358, 671, 0.98, crane, -0.22)
  place(505, 597, 0.63, crane, -0.26)
  for (const [i, color] of ['#ad9893', '#868888', '#4e7273', '#275357', '#183e44'].entries()) {
    ridge((t) => 737 + i * 49 + 79 * Math.sin(t * 6.5 - 1.4 + i * 0.42), 42, color, i > 2 ? 13 : 0)
    fill(gradient(702 + i * 50, 880 + i * 50, '#fff7de00', '#ffeeccbc'), 0, 702 + i * 50)
  }
  texture('dawn', 0.87, 78)
}

function commemorativeStamp(name, color, draw) {
  canvas = createCanvas(240, 300)
  c = canvas.getContext('2d')
  fill(color)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  place(120, 170, 1, draw)
  texture('stamp-' + name, 0.84, 82)
}
const ink = '#35273a'
function smile(x, y, s = 1, wink = false) {
  place(x, y, s, () => {
    for (const d of [-1, 1]) {
      oval('#fa8771', 42 * d, 12, 13, 8)
      if (d === 1 && wink) shape(ink, 'M34 -8 L18 0 L34 4', 6)
      else oval(ink, d * 25, -3, 6, 10)
    }
    shape(ink, 'M-10 10 Q0 24 10 10', 5)
  })
}
function nap(x, y) {
  place(x, y, 1, () => {
    shape(ink, 'M-44 -4 Q-31 11 -18 -4 M18 -4 Q31 11 44 -4', 6)
    oval(ink, 0, 13, 7, 9)
    for (const d of [-1, 1]) oval('#ff9778', d * 50, 12, 11, 7)
  })
}
function twinkle(x, y, s = 1) {
  place(x, y, s, () => shape('#fff6bb', 'M0 -20 Q3 -3 16 0 Q3 3 0 20 Q-3 3 -16 0 Q-3 -3 0 -20'))
}
function stamps() {
  commemorativeStamp('lake', '#c9e3de', () => {
    oval('#ffb05e', 69, -63, 33)
    shape('#438c80', 'M-143 78 L-30 -93 Q-14 -115 0 -93 L129 78Z')
    shape('#fffaf0', 'M-71 -31 L-30 -93 Q-14 -115 0 -93 L48 -31 L16 -43 L-2 -25 L-25 -42 L-47 -25Z')
    nap(-9, 10)
    fill('#73b8c5', -120, 68, 240, 65)
    shape('#fff4d2', 'M-97 81 H-27 M-5 107 H66 M51 85 H86', 6)
    shape('#365975', 'M-95 -43 h19 l-19 22 h19 M-78 -94 h26 l-26 31 h26', 6)
  })
  commemorativeStamp('poppy', '#ffebca', () => {
    shape('#56804c', 'M-6 5 Q22 71 -2 145 M8 98 Q-4 70 -60 74 M13 107 Q25 84 54 79', 10)
    oval('#669859', -40, 91, 42, 18, 0.6)
    oval('#48825a', 45, 99, 38, 16, -0.62)
    place(
      0,
      -18,
      1,
      () => {
        for (let i = 0; i < 6; i++) {
          c.rotate(tau / 6)
          oval(i % 2 ? '#ef5238' : '#de3825', 0, -54, 46, 43)
        }
        oval('#ffbf46', 0, 0, 56)
        shape(ink, 'M-71 -17 H71 M-40 -12 H40', 7)
        for (const x of [-32, 32]) {
          oval(ink, x, -2, 27, 24)
          stroke('#fff7e3', 5, x - 13, -2, x - 4, -12)
        }
        shape(ink, 'M-13 29 Q3 43 18 25', 6)
      },
      -0.13,
    )
  })
  commemorativeStamp('coast', '#9ed8e1', () => {
    stroke('#593e36', 6, 17, 43, 17, -108)
    shape('#e14b37', 'M17 -110 L65 -100 L17 -86Z')
    shape('#fffcdf', 'M10 -97 Q-38 -67 -102 20 Q-19 0 10 14Z')
    oval('#ffcf46', 52, 21, 34, 42)
    oval('#ffda51', 54, -20, 36)
    oval('#db5730', 91, -14, 20, 9)
    oval(ink, 68, -28, 5, 7)
    shape('#28496d', 'M-100 30 L109 30 L81 79 H-64Z')
    fill('#e85436', -100, 30, 210, 12)
    for (const x of [-42, 0, 42]) oval('#fff0bd', x, 57, 9)
    for (const y of [84, 109]) {
      shape(y === 84 ? '#fff9e6' : '#4a92ae', `M-120 ${y} q30 -19 60 0 t60 0 t60 0 t60 0`, 12)
    }
  })
  commemorativeStamp('dusk', '#243464', () => {
    oval('#ffdf83', -4, 8, 87)
    nap(-10, 21)
    shape('#e95a59', 'M-81 -32 Q-48 -149 64 -91 Q91 -79 94 -18 L57 -54 L78 -32Z')
    shape('#fffbdb', 'M-80 -29 Q-16 -58 74 -32', 22)
    oval('#fffbdb', 95, -15, 17)
    twinkle(-86, -86)
    twinkle(87, 81, 1.3)
    twinkle(-77, 93, 0.6)
  })
  commemorativeStamp('heart', '#f3b6bf', () => {
    // Express post on foot.
    shape(ink, 'M-19 26 L-52 76 L-88 44 M16 31 L60 58 L37 99', 10)
    oval('#b93148', -90, 37, 14, 23, 0.44)
    oval('#b93148', 45, 98, 24, 13, 0.42)
    place(
      7,
      -20,
      1,
      () => {
        fill('#fff7da', -88, -61, 176, 119)
        shape('#dc956b', 'M-88 -61 L0 8 L88 -61 M-88 58 L-22 -9 M88 58 L22 -9', 4)
        shape('#d93550', 'M0 27 C-79 -27 -18 -54 0 -24 C22 -56 74 -20 0 27')
      },
      0.22,
    )
    shape('#fff9ef', 'M-108 -94 H-51 M-112 -68 H-75', 7)
  })
  commemorativeStamp('clover', '#cbe9c3', () => {
    shape('#286a4a', 'M-8 17 Q-26 70 31 102', 9)
    for (let i = 0; i < 4; i++) {
      c.rotate(tau / 4)
      shape(i % 2 ? '#388952' : '#47a661', 'M0 0 C-95 -6 -113 -68 -71 -68 C-69 -111 -8 -96 0 0')
    }
    oval('#89cb68', 0, 0, 46)
    smile(0, 0, 1, true)
    twinkle(88, 62)
    twinkle(1, -96, 0.8)
    twinkle(-93, -3, 0.6)
  })
  commemorativeStamp('cat', '#ffe0b4', () => {
    shape('#d77839', 'M-85 51 L-92 -81 L-41 -48 Q-12 -59 33 -47 L79 -84 L85 47Z')
    oval('#e99145', -3, 20, 88, 69)
    for (const x of [-30, -5, 20]) oval('#a24f29', x, -29, 7, 23)
    oval('#fff4d9', -5, 50, 64, 36)
    nap(-9, 17)
    oval('#c7edfbda', 21, 43, 23)
    oval('#fff', 15, 34, 7)
    fill('#589da5', -120, 67, 240, 70)
    for (const x of [-62, 61]) oval('#fff8ea', x, 70, 28, 22)
    shape(ink, 'M-28 -97 h23 l-23 25 h23 M11 -123 h27 l-27 29 h27', 6)
  })
  commemorativeStamp('cake', '#f7c3db', () => {
    oval('#9a5b73', 0, 89, 103, 13)
    fill('#ffdd92', -81, -28, 162, 114)
    fill('#e4515e', -81, 59, 162, 16)
    for (const x of [-47, 0, 47]) {
      fill('#339d9c', x - 7, -81, 14, 54)
      oval('#fa6a29', x, -99, 10, 19, 0.23)
      oval('#ffe85a', x, -93, 5, 10)
    }
    for (let i = -3; i <= 3; i++) oval('#fffbea', i * 23, -23, 16, 24)
    smile(0, 25, 1.12)
    shape(ink, 'M-79 34 Q-105 25 -107 -16 M79 34 Q105 25 107 -16', 7)
    oval(ink, -107, -16, 9)
    oval(ink, 107, -16, 9)
  })
  commemorativeStamp('maple', '#ffe4a6', () => {
    shape(ink, 'M-15 22 L-27 80 L-56 81 M16 26 L37 77 L73 58', 9)
    oval('#983134', -52, 79, 21, 12, -0.12)
    oval('#983134', 67, 58, 12, 22, -0.57)
    place(
      0,
      -12,
      1.25,
      () => {
        shape(
          '#eb572a',
          'M0 -80 L13 -45 L28 -57 L21 -13 L48 -40 L51 -22 L78 -28 L67 -4 L82 1 L36 29 L47 43 L0 36 L-47 43 L-36 29 L-82 1 L-67 -4 L-78 -28 L-51 -22 L-48 -40 L-21 -13 L-28 -57 L-13 -45Z',
        )
        smile(0, 7, 0.84, true)
      },
      -0.18,
    )
    shape('#db8349', 'M-95 50 l13 -13 M-78 62 l10 -14 M86 11 l16 -15', 5)
  })
  commemorativeStamp('tree', '#b9dbe5', () => {
    fill('#7e4f3b', -14, 64, 28, 42)
    shape('#226855', 'M0 -98 L69 -9 L48 -9 L96 80 L-96 80 L-48 -9 L-69 -9Z')
    shape('#e63439', 'M39 15 Q80 13 92 -19 L111 2 Q89 39 40 38')
    shape('#ff5347', 'M-63 14 Q0 32 62 14', 23)
    oval('#a6d76f', 0, -11, 32, 29)
    smile(0, -10, 0.64)
    shape(
      '#ffbd2e',
      'M0 -127 L9 -108 L31 -107 L15 -92 L20 -70 L0 -81 L-20 -70 L-15 -92 L-31 -107 L-9 -108Z',
    )
    for (const x of [-48, 0, 48]) oval('#ffe692', x, 54, 9)
    twinkle(-75, -66)
    twinkle(78, -88, 0.7)
  })
  commemorativeStamp('crane', '#ffdfaf', () => {
    oval('#ec7252', -5, 0, 91)
    shape('#fff8e6', 'M-109 120 Q-47 67 -68 -22 Q-78 -102 -4 -91 Q57 -87 28 -24 Q-8 11 -6 118Z')
    shape(ink, 'M-70 -48 Q-47 -66 36 -59 Q44 -22 -11 -14 Q-38 -10 -26 55 Q-58 30 -52 -16Z')
    oval('#fff6dc', -6, -43, 11)
    oval(ink, -3, -41, 6)
    oval('#cd2a39', -19, -85, 32, 14, -0.12)
    shape('#f9c12b', 'M33 -52 L110 -7 L17 -21Z')
    place(
      56,
      30,
      1,
      () => {
        fill('#fffbee', -49, -35, 98, 70)
        shape('#99634d', 'M-48 -33 L0 5 L48 -33', 4)
        shape('#d93646', 'M0 14 C-39 -16 -8 -24 0 -10 C11 -25 36 -13 0 14')
      },
      0.22,
    )
  })
}
seed = 735
blossom()
meadow()
tea()
autumn()
winter()
dawn()
stamps()

// Transparent illustrations share the landscape underneath with the stationery.
seed = 2512
start('transparent')
drawCards({
  c,
  W,
  H,
  place,
  shape,
  fill,
  stroke,
  gradient,
  oval,
  branch,
  flower,
  random,
  jitter,
  save(name) {
    texture('card-' + name, 0.73, 82)
    c.clearRect(0, 0, W, H)
  },
})
