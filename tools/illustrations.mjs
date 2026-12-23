// Deterministic landscapes and botanical prints. Regenerate only when changing the artwork.
import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync, mkdirSync } from 'node:fs'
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
function texture(name, amount = 1) {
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
  writeFileSync(path + '/' + name + '.webp', canvas.toBuffer('image/webp', 86))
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
