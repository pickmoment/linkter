// Coordinates match the 1440 × 980 prints. Leave the lettering to the browser.
export function drawCards({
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
  save,
}) {
  const gold = '#d39a49',
    cream = '#fff5da',
    coral = '#de5140',
    pine = '#245954'
  const tau = 2 * Math.PI
  function glint(x, y, r, color = '#ffdc88') {
    place(x, y, r / 20, () => {
      shape(color, 'M0 -26 Q2 -2 19 0 Q2 1 0 26 Q-2 1 -19 0 Q-2 -2 0 -26')
    })
  }
  function heart(x, y, s, color, angle = 0) {
    place(x, y, s, () => shape(color, 'M0 18 C-46 -12 -13 -29 0 -9 C13 -29 46 -12 0 18'), angle)
  }
  function mirrored(draw) {
    for (const side of [1, -1]) {
      c.save()
      if (side < 0) c.translate(W, 0)
      c.scale(side, 1)
      draw()
      c.restore()
    }
  }
  function garland(color, draw) {
    mirrored(() => {
      shape(color, 'M-15 174 Q270 208 575 -25', 3)
      for (let i = 0; i < 6; i++) {
        const t = (i + 0.65) / 6
        place(
          -15 + 570 * t + 20 * t * t,
          174 + 68 * t - 267 * t * t,
          1,
          () => draw(i),
          Math.atan((68 - 534 * t) / (570 + 40 * t)),
        )
      }
    })
  }

  function postcard() {
    // Striped beacon and the rocky headland.
    place(1190, 663, 1, () => {
      shape('#fff9de', 'M-40 -202 H40 L66 76 H-67Z')
      shape(coral, 'M-43 -169 H43 L49 -103 H-49Z M-55 -39 H55 L61 25 H-61Z')
      shape('#43607736', 'M-40 -202 H-14 L-25 76 H-67Z')
      fill('#254453', -51, -211, 102, 14)
      fill('#ffca70', -29, -269, 58, 56)
      for (const x of [-29, -10, 10, 29]) stroke('#244358', 5, x, -272, x, -209)
      stroke('#244358', 4, 0, -309, 0, -278)
      oval('#b94332', 0, -311, 6)
      shape('#c03b34', 'M-45 -267 L0 -303 L45 -267Z')
      shape('#264352', 'M-48 -207 V-232 H48 V-207', 4)
      for (let x = -36; x <= 36; x += 12) stroke('#264352', 2, x, -232, x, -209)
      for (const y of [-142, -73, -9]) {
        fill('#285060', -7, y, 14, 22)
        oval('#285060', 0, y, 7)
      }
      fill('#324451', -13, 46, 26, 42)
    })
    shape('#467970', 'M932 809 L1078 752 L1125 733 L1287 724 L1376 680 L1440 663 V812Z')
    shape(
      '#354f59',
      'M898 817 L985 789 L1047 795 L1092 768 L1120 776 L1226 755 L1256 761 L1320 729 L1365 736 L1440 714 V833Z',
    )
    for (let i = 0; i < 80; i++)
      oval('#fff4db9e', 925 + random() * 505, 815 + random() * 36, random() * 56, 1.8)
    // Compass rose and a wave flourish.
    place(720, 177, 1, () => {
      for (let j = 0; j < 8; j++) {
        const r = j % 2 ? 31 : 55
        shape('#296374', `M-9 0 L0 -${r} V0Z`)
        shape('#296374', `M9 0 L0 -${r} V0Z`, 2)
        c.rotate(tau / 8)
      }
      oval(cream, 0, 0, 6)
    })
    mirrored(() => {
      stroke('#42727b', 2, 510, 177, 646, 177)
      oval('#42727b', 497, 177, 4)
      shape(
        '#42727b',
        'M720 447 q-17 -14 -34 0 t-34 0 t-34 0 M720 462 q-17 -14 -34 0 t-34 0 t-34 0',
        3,
      )
    })
  }

  function thanks() {
    // A second spray of poppies balances the printed bouquet.
    place(
      W,
      0,
      1,
      () => {
        for (let i = 0; i < 15; i++)
          branch(40 + random() * 390, 60, 165 + random() * 320, random() * 1.6 - 0.8, false)
        for (const [i, [x, y, s]] of [
          [87, 308, 1.35],
          [245, 183, 1.78],
          [426, 96, 1.08],
          [334, 350, 0.78],
          [529, 16, 0.84],
          [116, 42, 1.56],
        ].entries())
          flower(x, -y * 0.9, s, i % 2 ? '#dd5032' : '#f58b75')
      },
      Math.PI,
    )
    for (let i = 0; i < 135; i++) {
      const x = random() * 680,
        y = random() * 610
      if (x + y > 705) continue
      const side = i % 2
      oval('#c89142cd', side ? W - x : x, side ? y : H - y, random() * 6, random() * 7)
    }
    shape('#b08242', 'M570 653 Q674 620 796 642 T928 629 M630 670 Q770 648 844 658', 3)
  }

  function invite() {
    // Gilded laurel wreath with a loose pair of elliptical rings.
    fill('#f6f4e8ed')
    for (const angle of [-0.13, 0.09]) {
      c.beginPath()
      c.ellipse(720, 490, 477, 370, angle, 0, tau)
      c.lineWidth = 3
      c.strokeStyle = '#bc924c'
      c.stroke()
    }
    mirrored(() => {
      for (let i = 0; i < 21; i++) {
        const t = -1.36 + i * 0.134
        const x = 720 - 474 * Math.cos(t),
          y = 490 + 374 * Math.sin(t)
        place(
          x,
          y,
          0.65 + random() * 0.5,
          () => {
            for (const dir of [1, -1]) {
              place(
                0,
                0,
                dir === 1 ? 1 : 1.42,
                () => {
                  shape(
                    ['#57765eee', '#81916cdd', '#384f40e8', '#9fac79ec'][Math.floor(random() * 4)],
                    'M0 0 Q-39 -42 0 -107 Q41 -40 0 0',
                  )
                  stroke('#e4d9a6ad', 1.5, 0, 0, 0, -87)
                },
                dir * 0.69 + jitter() * 0.65,
              )
            }
            if (i % 2) {
              stroke(gold, 2, 0, 0, -15, -76)
              oval('#ba893a', -15, -76, 9)
              oval('#e9b85d', -30, -55, 7)
            }
          },
          -t,
        )
      }
      shape(gold, 'M720 603 H649 M720 604 C651 517 595 621 720 604 Q680 613 659 671', 4)
    })
  }

  function birthday() {
    garland('#edd496', (i) => {
      shape([coral, '#f5be57', '#85c9b7', '#f68983'][i % 4], 'M-39 1 H39 L0 85Z')
      shape('#fff2d59c', 'M-31 12 H31 L0 73Z', 2)
    })
    for (let i = 0; i < 54; i++) {
      const x = random() * W,
        y = random() * 800
      if (Math.abs(x - 720) < 520 && y > 145 && y < 461) continue
      glint(x, y, 6 + random() * 12)
    }
    // Vanilla layer cake, scalloped icing, berries and candlelight.
    place(720, 815, 1, () => {
      oval('#152942ab', 0, 74, 285, 47)
      oval('#67a79e', 0, 54, 268, 46)
      oval('#fff1d0', 0, 42, 271, 43)
      oval('#eab880', 0, 37, 219, 30)
      fill(gradient(-128, 32, '#d79354', '#ffdc94'), -201, -130, 402, 162)
      oval('#ffdc94', 0, 30, 201, 30)
      for (const [y, color, size] of [
        [-62, '#dd5548', 13],
        [-42, cream, 25],
        [12, cream, 19],
      ]) {
        place(0, y, 1, () => shape(color, 'M-201 0 Q0 57 201 0', size))
      }
      for (let j = -5; j <= 5; j++) {
        const y = -131 - j * j * 1.3
        oval(cream, j * 36, y, 21, j % 2 ? 46 : 62)
      }
      oval(cream, 0, -142, 203, 44)
      for (const [i, x] of [-94, 0, 94].entries()) {
        const h = i === 1 ? 126 : 93
        const color = ['#ef7776', '#5baea2', '#ea9863'][i]
        place(x, -149 - h, 1, () => {
          fill(color, -12, 0, 24, h)
          for (let j = 8; j < h - 12; j += 24) stroke(cream, 7, -12, j + 12, 12, j)
          stroke('#6a4530', 4, 0, 0, 0, -17)
          const glow = c.createRadialGradient(0, -42, 0, 0, -42, 103)
          glow.addColorStop(0, '#ffb33cd9')
          glow.addColorStop(1, '#ffa73700')
          oval(glow, 0, -42, 103)
          shape('#ffb633', 'M0 -10 Q-43 -23 4 -85 Q1 -68 17 -46 Q33 -17 0 -10')
          oval('#fff7d0', 0, -30, 10, 20)
        })
      }
      for (let i = -3; i <= 3; i++) {
        place(i * 53, -108 - i * i * 3, 1, () => {
          oval('#fff9e0', 0, 1, 28, 15)
          oval('#db3a37', 0, -19, 20, 21)
          oval('#fc8171', -7, -26, 5, 7, 0.5)
          shape('#39634a', 'M0 -38 q-2 -19 16 -27', 3)
        })
      }
    })
  }

  function panorama() {
    function balloon(color, shade) {
      for (const x of [-21, 21]) stroke('#6d5544', 3, x, 127, x * 0.75, 159)
      shape('#895534', 'M-24 152 H24 L19 182 H-19Z')
      fill('#c98643', -26, 151, 52, 8)
      shape(
        shade,
        'M-28 133 C-69 67 -115 41 -114 -23 C-112 -164 112 -164 114 -23 C115 41 69 67 28 133Z',
      )
      shape(cream, 'M-23 130 C-51 58 -80 12 -80 -32 C-79 -150 79 -150 80 -32 C80 12 51 58 23 130Z')
      shape(color, 'M-18 130 C-33 54 -42 21 -40 -47 C-35 -140 35 -140 40 -47 C42 21 33 54 18 130Z')
      shape('#ffce7833', 'M-24 131 Q-81 -117 0 -128 Q-40 -1 0 131Z')
      fill('#9e5b3f', -30, 123, 60, 13)
      for (let j = -2; j < 3; j++) {
        place(j * 41, 22, 1, () => shape('#b78845', 'M-21 -5 Q0 36 21 -5', 3))
      }
    }
    place(950, 306, 1.38, () => balloon('#e76138', '#c84329'), 0.08)
    place(572, 413, 0.62, () => balloon('#487f83', '#2a5559'), -0.15)
    place(272, 269, 0.36, () => balloon('#edb04f', '#e27b42'), 0.07)
    for (let i = 0; i < 150; i++)
      oval('#ffffff4b', random() * W, 450 + jitter() * 60, random() * 180, random() * 6)
  }

  function congrats() {
    const colors = ['#c2822c', '#ebbb60', '#f67855', pine, '#7fafa1']
    // Twin paper cones bursting with streamers.
    mirrored(() => {
      place(
        127,
        860,
        1,
        () => {
          for (let i = 0; i < 8; i++) {
            place(
              0,
              -130,
              0.48 + random() * 0.49,
              () => {
                shape(
                  colors[i % 5],
                  'M0 0 C-22 -94 110 -82 77 -156 S-39 -151 -45 -237 Q-49 -292 30 -321',
                  8,
                )
              },
              i * 0.39 - 1.37,
            )
          }
          shape(pine, 'M-88 -134 H88 L0 232Z')
          shape(
            '#edbd69',
            'M-83 -114 L76 -85 L63 -34 L-69 -58Z M-55 0 L50 20 L38 72 L-41 60Z M-27 119 L24 130 L12 180 L-14 174Z',
          )
          oval('#e7a84c', 0, -135, 88, 15)
          oval('#825135', 0, -137, 76, 10)
        },
        0.76,
      )
      for (let j = 0; j < 27; j++) {
        const x = random() * 680,
          y = 75 + random() * 850
        if (x > 175 && y > 340 && y < 640) continue
        glint(x, y, random() * 20 + 9, gold)
      }
    })
    for (let j = 0; j < 225; j++) {
      const x = random() * W,
        y = random() * H
      if (Math.abs(x - 720) < 545 && Math.abs(y - 490) < 187) continue
      place(x, y, 0.55 + random(), () => fill(colors[j % 5], -5, -10, 10, 23), random() * tau)
    }
    place(720, 245, 1, () => {
      shape('#cd9238', 'M-97 -53 L-44 -8 L0 -77 L43 -8 L97 -53 L69 36 Q0 24 -69 36Z')
      for (const x of [-97, 0, 97]) oval(gold, x, x === 0 ? -83 : -55, 10)
      shape(gold, 'M-66 50 Q0 37 66 50', 7)
      glint(0, -5, 16, cream)
    })
    shape(gold, 'M514 661 Q710 691 926 661 Q712 710 514 661')
  }

  function love() {
    for (let i = 0; i < 69; i++) {
      const x = random() * W,
        y = random() * 651
      if (Math.abs(x - 720) < 300 && y > 100 && y < 447) continue
      oval(
        i % 2 ? '#f994a6ad' : '#f6b4bd',
        x,
        y,
        6 + random() * 11,
        5 + random() * 3,
        random() * tau,
      )
    }
    // A pair of lovebirds on the bridge.
    place(969, 754, 1, () => {
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        shape('#a6625c', 'M33 -14 V2 M52 -16 V7', 4)
        shape('#fffbf1', 'M9 -58 C9 -104 62 -103 67 -65 Q72 -46 114 -54 Q80 -5 41 -10 Q6 -14 9 -58')
        shape('#edb4aa', 'M40 -36 Q49 -59 89 -44 Q65 -9 40 -36')
        oval('#422935', 26, -66, 4)
        oval('#f39489', 28, -54, 6, 3)
        shape('#df8c3e', 'M13 -66 L0 -61 L11 -55')
        c.restore()
      }
      heart(0, -126, 0.87, '#d74b61', 0.12)
    })
    heart(443, 246, 1.17, '#df697c', -0.4)
    heart(1000, 328, 0.92, '#df697c', 0.37)
    heart(1042, 269, 0.46, '#ef9ba7', 0.38)
    shape('#d65d76', 'M541 424 Q701 387 880 414 Q703 401 541 424')
  }

  function cheer() {
    c.setLineDash([15, 12])
    shape(
      '#398783',
      'M-30 144 C142 48 315 178 233 337 C141 499 5 330 169 290 C338 249 439 540 867 446 Q1050 409 1163 320',
      5,
    )
    c.setLineDash([])
    place(
      1230,
      265,
      1.14,
      () => {
        shape('#ed9930', 'M-108 -55 L99 -76 L-39 72 L-43 8Z')
        shape('#ffd45b', 'M-108 -55 L99 -76 L-43 8Z M-24 19 L99 -76 L20 77Z')
        shape('#ae6232', 'M-39 72 L-24 19 L-3 47Z')
      },
      -0.13,
    )
    for (const [x, y] of [
      [188, 164],
      [310, 410],
      [860, 126],
      [1095, 158],
      [1322, 380],
      [553, 116],
    ])
      glint(x, y, 22, '#f4b029')
  }

  function comfort() {
    garland('#8e6944', (i) => {
      const length = [116, 63, 97, 34, 61, 12][i]
      stroke('#997557', 3, 0, 0, 0, length)
      fill('#795439', -10, length, 20, 13)
      oval('#f4c36841', 0, length + 33, 44)
      oval('#f6b950', 0, length + 33, 19, 23)
      oval('#fff7ba', 0, length + 35, 12, 15)
    })
    heart(852, 496, 0.78, '#ce7157', -0.19)
    heart(894, 448, 0.42, '#ee986d', 0.23)
    for (const [i, x] of [270, 310, 369].entries()) {
      place(
        x,
        582 - i * 53,
        0.7 + i * 0.2,
        () => shape('#a46546', 'M-16 -16 H16 L-16 16 H16', 6),
        -0.28 + i * 0.14,
      )
    }
  }

  function clouds(color) {
    mirrored(() => {
      place(-60, 259, 1, () => {
        shape(
          color,
          'M0 0 H270 Q316 0 307 -33 Q304 -57 275 -55 Q264 -105 215 -93 Q196 -163 121 -145 Q69 -137 73 -78 H0 M0 24 H203 M219 24 H244 M114 -51 C195 -21 183 -122 131 -89 Q113 -74 135 -67',
          4,
        )
      })
      place(80, 452, 0.8, () => {
        shape(
          color,
          'M0 0 H181 C214 -2 206 -43 184 -39 C176 -106 84 -100 77 -45 Q36 -52 42 -18 M87 20 H293',
          4,
        )
      })
    })
  }
  function harvest() {
    clouds('#ffcf7eab')
    for (let i = 0; i < 21; i++) {
      const x = random() * W,
        y = random() * 500
      if (Math.abs(x - 720) > 388 || y < 65 || y > 385) glint(x, y, 6 + random() * 10)
    }
    place(720, 124, 1, () => {
      oval('#ffcc80', 0, 0, 33)
      for (const sign of [1, -1]) {
        oval('#f6bd6e', sign * 67, 0, 7)
        stroke('#e9b777', 2, sign * 88, 0, sign * 173, 0)
      }
    })
    shape('#362539', 'M0 986 Q390 949 684 919 Q799 910 1117 980Z')
    for (const [x, y, s] of [
      [553, 923, 0.76],
      [727, 927, 1],
    ]) {
      place(
        x,
        y,
        s,
        () => {
          oval(cream, 0, -60, 63, 84)
          oval(cream, 0, -141, 56, 50)
          for (const side of [-1, 1]) {
            oval(cream, side * 28, -226, 17, 71, side * 0.18)
            oval('#f6b398', side * 28, -226, 8, 55, side * 0.18)
          }
          oval('#edc9a5', 20, -19, 23)
          oval('#fff8ec', 24, -25, 21)
        },
        x < 600 ? 0.15 : -0.12,
      )
    }
  }

  function christmas() {
    mirrored(() => {
      for (let j = 0; j < 8; j++) {
        place(
          -20,
          10,
          1,
          () => {
            const n = 464 - j * 21
            stroke('#694e33', 6, 0, 0, n, 0)
            for (let i = 0; i < n; i += 5) {
              const len = 46 + random() * 53
              for (const sign of [1, -1])
                stroke(
                  ['#327254', '#417f63', '#224e3d', '#62926e'][Math.floor(random() * 4)],
                  4,
                  i,
                  0,
                  i + len,
                  ((sign * (n - i)) / n) * len,
                )
            }
          },
          j * 0.19 - 0.12,
        )
      }
      for (const [x, y, r, color] of [
        [135, 391, 66, '#cf4539'],
        [283, 215, 39, '#e9b24d'],
        [438, 124, 28, '#c8493a'],
      ]) {
        stroke('#efcc7b', 3, x, 60, x, y - r)
        fill('#d6a34b', x - r * 0.18, y - r * 1.16, r * 0.36, r * 0.26)
        oval(color, x, y, r)
        oval('#fff5d89c', x - r * 0.43, y - r * 0.53, r * 0.26, r * 0.11, -0.8)
        place(x, y, r / 60, () =>
          shape(cream, 'M-58 -8 l14 15 15 -15 15 15 14 -15 14 15 15 -15 15 15 14 -15', 4),
        )
      }
      for (const [x, y] of [
        [100, 124],
        [357, 71],
        [78, 262],
      ]) {
        oval(coral, x, y, 17)
        oval('#b23431', x + 28, y + 9, 14)
        oval('#e26954', x + 12, y + 23, 12)
      }
      glint(271, 433, 19)
      glint(542, 148, 12)
    })
    glint(720, 138, 45)
  }

  function newyear() {
    clouds('#c68138a8')
    // Plum blossoms against the sunrise.
    mirrored(() => {
      shape(
        '#784233',
        'M0 55 Q127 93 254 65 L391 110 L257 80 Q183 96 144 93 L230 143 L302 151 L229 155 Q120 93 0 96Z',
      )
      for (const [x, y, r] of [
        [81, 96, 24],
        [160, 89, 22],
        [210, 138, 30],
        [279, 148, 13],
        [293, 85, 27],
        [367, 102, 17],
      ]) {
        place(
          x,
          y,
          r,
          () => {
            for (let j = 0; j < 5; j++) {
              c.rotate(tau / 5)
              oval(j % 2 ? '#d64736' : '#cc3b2f', 0, -0.67, 0.52, 0.62)
              stroke('#ffdc96', 0.05, 0, 0, 0, -0.65)
              oval(cream, 0, -0.65, 0.08)
            }
            oval('#ffcb67', 0, 0, 0.26)
          },
          random(),
        )
      }
    })
    place(720, 171, 1, () => {
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8)
        oval('#bf5636', 0, -31, 8, 23)
      }
      oval('#d49940', 0, 0, 10)
    })
  }
  for (const [name, draw] of Object.entries({
    postcard,
    thanks,
    invite,
    birthday,
    panorama,
    congrats,
    love,
    cheer,
    comfort,
    harvest,
    christmas,
    newyear,
  })) {
    c.save()
    draw()
    c.restore()
    save(name)
  }
}
