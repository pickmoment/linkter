import { bitmap, icon } from './sprites.js'
import { stamps } from '../legacyCatalog.js'

const bunny = bitmap(
  `
...........xxxx.....xxxx............
..........xwwwwx...xwwwwx...........
.........xwwhhwwx.xwwhhwwx..........
.........xwhpphwx.xwhpphwx..........
.........xwhpphwx.xwhpphwx..........
.........xwhpphwx.xwhpphwx..........
.........xwhpphwx.xwhpphwx..........
.........xwhpphwxxxwhpphwx..........
.........xwhphwwwwwwwhphwx..........
.........xwwwwwwwwwwwwwwx...........
........xwwwwwwwwwwwwwwwwx..........
.......xwwwwwwwwwwwwwwwwwwx.........
......xwwwwwwwwwwwwwwwwwwwwx........
......xwwwwwwwwwwwwwwwwwwwwx........
.....xwwwwwwwwwwwwwwwwwwwwwwx.......
.....xwwwwwwxxwwwwwwxxwwwwwwx.......
.....xwwwwwwxxwwwwwwxxwwwwwwx.......
.....xwwppppwwwxwwxwwwppppwwx.......
.....xcwppppwwwwxxwwwwppppwcx.......
......xcwwwwwwwwwwwwwwwwwwcx........
.......xxcwwwwwwwwwwwwwwcxx.........
.........xxwwwwwwwwwwwwxx...........
.........xwwxxxxxxxxxxxxwx..........
........xwwxpwwwwwwwwpppxwx.........
........xwxwppwwwwwwppwwxwx.........
.......xwwwwxwppxxppwwxwwwwx........
.......xcwwwxwwxrrxwwwxwwwcx........
.......xxccxwwwxrrxwwwwxccxx........
......xwwxxwwppwxxwppwwwxxwwx.......
......xwwxcppwwwwwwwwppwcxwwx.......
......xcwxpppppppppppppppxwcx.......
.......xxwwxxxxxxxxxxxxxwwxx........
.........xxx...........xxx..........`,
  { x: '#755469', c: '#f3dfdc' },
)

const blossom = bitmap(
  `
....xxx....
...xwwwx...
.xwxwwwxwx.
xwwwyyywwwx
xwwyyYyywwx
.xwwYYYwwx.
..xwwwwwx..
..xwwxwwx..
...xxGxx...
.gg..G..gg.
.Ggg.G.ggG.
..GGgGgGG..
.....G.....
`,
  { x: '#cc9972' },
)
const tulip = bitmap(
  `
.x.x.x.
xpxpxpx
xpphppx
xpppppx
.xPPPx.
..xxx..
gg.G...
GggG.gg
.GGGgG.
...GG..
...G...`,
  { x: '#b46979' },
)
const details = {
  air: ['heart', 'heart'],
  berry: ['berry', 'cherry'],
  night: ['star', 'planet'],
  garden: ['clover', 'flower'],
  sakura: ['flower', 'petal'],
  sea: ['whale', 'spark'],
  honey: ['bee', 'flower'],
  lilac: ['bow', 'heart'],
}
export function paperArt(theme) {
  const [main] = details[theme]
  return icon(
    main,
    theme === 'sakura'
      ? { w: '#ffaabc', s: '#fa8ca4' }
      : theme === 'lilac'
        ? { h: '#f4dafa', p: '#cdadf1', P: '#ae83db' }
        : {},
  )
}
export function vignette(theme) {
  const [, accent] = details[theme]
  if (theme !== 'air') {
    return (
      '<i class="feature">' +
      paperArt(theme) +
      '</i><i class="accent">' +
      icon(accent) +
      '</i>' +
      icon('spark') +
      icon('spark')
    )
  }
  return (
    '<i>' +
    tulip +
    '</i><i>' +
    blossom +
    '</i><i>' +
    bunny +
    '</i><i>' +
    tulip +
    '</i><i>' +
    blossom +
    '</i>' +
    icon('heart') +
    icon('heart')
  )
}

export function stamp(id) {
  return '<div class="stamp ' + stamps[id][0] + '"><div>' + icon(stamps[id][0]) + '</div></div>'
}
export function postage(id) {
  return (
    stamp(id) +
    `<svg viewBox="0 0 128 74" class="postmark" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M2 26q12 -7 25 0t24 0t18 0M2 33q12 -7 25 0t24 0t18 0M2 40q12 -7 25 0t24 0t18 0M2 47q12 -7 25 0t24 0t18 0"/>
      <circle cx="96" cy="37" r="30"/><circle cx="96" cy="37" r="26"/>
      <path d="M73 29h46M73 45h46"/>
    </g>
    <g fill="currentColor" text-anchor="middle" font-family="monospace" font-weight="bold">
      <text x="96" y="26" font-size="8">LINKTER</text>
      <text x="96" y="56" font-size="9">POST</text>
      <path d="M96 34c-5 -6 -12 1 0 9c12 -8 5 -15 0 -9"/>
    </g>
  </svg>`
  )
}
