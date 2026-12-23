// Paint on a low resolution grid so cloud edges line up with the pixel artwork.
export function mountSky(canvas) {
  const ctx = canvas.getContext('2d')
  function paint() {
    const w = (canvas.width = Math.round(innerWidth / 3))
    const h = (canvas.height = Math.round(innerHeight / 3))
    let seed = 139
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const rect = (x, y, a, b, c) => {
      ctx.fillStyle = c
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b))
    }
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    ;['#9abbfa', '#bcc9ff', '#e3d5ff', '#ffcfe5', '#ffe2cf'].forEach((c, i) =>
      grad.addColorStop(i / 4, c),
    )
    rect(0, 0, w, h, grad)

    // Each bank has several bands of light with an uneven underside.
    function bank(cx, cy, radius, palette) {
      const base = []
      for (let i = 0; i < 12; i++) {
        const u = (i / 11) * 2 - 1
        const r = (0.21 + rand() * 0.37) * radius * Math.sqrt(1.04 - u * u)
        base.push([cx + u * radius, cy - r * 0.32, r])
      }
      const points = []
      for (let x = Math.floor(cx - radius * 1.3); x < cx + radius * 1.3; x++) {
        let y = cy + 1
        for (const [a, b, r] of base) {
          if (Math.abs(x - a) < r) y = Math.min(y, b - Math.sqrt(r * r - (x - a) ** 2) * 0.85)
        }
        if (y > cy) continue
        points.push([x, Math.floor(y)])
      }
      for (const [x, y] of points) {
        const light = Math.sin(x / 7) * 1.4 + Math.sin(x / 3)
        const bottom = cy - (Math.abs(x - cx) / radius) ** 3 * 2
        rect(x, y, 1, Math.max(1, bottom - y), palette[0])
        const y2 = y + radius * 0.096 + light
        const y3 = y + radius * 0.27 + light * 2
        if (y2 < bottom) rect(x, y2, 1, bottom - y2, palette[1])
        if (y3 < bottom) rect(x, y3, 1, bottom - y3, palette[2])
      }
      for (let i = 0; i < 10; i++) {
        const x = cx + (rand() * 2 - 1) * radius
        rect(x, cy + rand() * 6 - 2, 2 + rand() * radius * 0.5, rand() * 2, palette[i % 3])
      }
    }
    for (let i = 0; i < w * 0.13; i++) {
      rect(rand() * w, rand() * h, 2 + rand() * 15, 1, '#fff6f52c')
    }
    const far = ['#fff3f9', '#ffe6f6', '#f8dcf8']
    const near = ['#fff9ee', '#ffece9', '#ffdfeb']
    const front = ['#fffdf3', '#fff6ef', '#ffe8e5']
    bank(w * 0.23, h * 0.19, Math.min(w * 0.17, 72), far)
    bank(w * 0.92, h * 0.235, Math.min(w * 0.14, 58), far)
    bank(-3, h * 0.53, Math.min(88, w * 0.24), far)
    bank(w * 0.98, h * 0.64, Math.min(100, w * 0.26), far)
    bank(w * 0.12, h * 0.78, Math.min(105, w * 0.26), near)
    bank(w * 0.85, h * 0.91, Math.min(130, w * 0.32), near)
    for (let x = 0; x < w + 80; x += 82) bank(x, h + 4, 78, front)
    bank(-7, h * 0.91, 68, front)
    bank(w + 7, h * 0.86, 59, front)
    for (let i = 0; i < (w * h) / 700; i++) {
      rect(rand() * w, rand() * h, 1, 1, '#fffaffaa')
    }
    const star = ['...w...', '...w...', '..www..', 'wwwwwww', '..www..', '...w...', '...w...']
    const heart = ['.pp..pp.', 'pwwpphpp', 'pwhhhhpp', '.phhhpp.', '..phpp..', '...pp...']
    function motif(rows, x, y) {
      rows.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (ch !== '.')
            rect(w * x + i, h * y + j, 1, 1, { w: '#fffefa', h: '#ffc5da', p: '#f592ba' }[ch])
        }),
      )
    }
    for (const [x, y] of [
      [0.05, 0.07],
      [0.32, 0.03],
      [0.74, 0.075],
      [0.949, 0.37],
      [0.077, 0.72],
      [0.885, 0.715],
      [0.44, 0.88],
      [0.135, 0.34],
      [0.55, 0.115],
      [0.225, 0.86],
      [0.84, 0.87],
    ])
      motif(star, x, y)
    for (const [x, y] of [
      [0.14, 0.12],
      [0.91, 0.48],
      [0.052, 0.605],
      [0.807, 0.055],
    ])
      motif(heart, x, y)
  }
  paint()
  addEventListener('resize', paint)
}
