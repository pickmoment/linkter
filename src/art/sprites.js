// Tiny pixel drawings for v1 links.
const palette = {
  x: '#51394f',
  w: '#fffefa',
  c: '#fff3dc',
  p: '#ffa8bf',
  P: '#fc779f',
  r: '#eb4d72',
  R: '#bb375c',
  m: '#e49aae',
  h: '#ffd4df',
  s: '#e4ccce',
  a: '#b091a5',
  y: '#ffe586',
  Y: '#ffb657',
  b: '#9ddaff',
  B: '#659dec',
  d: '#9479d0',
  l: '#cabbff',
  g: '#9fde89',
  G: '#539878',
  t: '#b37661',
  o: '#e99e72',
  f: '#ffc89b',
  u: '#fffcaa',
  v: '#8e5c89',
}
export function bitmap(pattern, colors = {}) {
  const rows = pattern
    .trim()
    .split('\n')
    .map((row) => row.trim())
  const paths = {}
  rows.forEach((row, y) => {
    for (let i = 0; i < row.length;) {
      const code = row[i]
      let j = i + 1
      while (row[j] === code) j++
      if (code !== '.')
        paths[code] = (paths[code] || '') + 'M' + i + ' ' + y + 'h' + (j - i) + 'v1H' + i + 'z'
      i = j
    }
  })
  const width = Math.max(...rows.map((row) => row.length))
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    width +
    ' ' +
    rows.length +
    '" shape-rendering="crispEdges">' +
    Object.entries(paths)
      .map(([k, d]) => '<path fill="' + (colors[k] || palette[k]) + '" d="' + d + '"/>')
      .join('') +
    '</svg>'
  )
}
const art = {
  bee: `
....x...x......
...xwx.xwx.....
..xwwx.xwwx....
..xbwbxbwbx....
...xxxxxxx.....
..xyyyxxyxx....
.xuuyyxxyyxx...
xxyyxyxxyyxxx..
.xyyxyxxyyxx...
.xoppyxxyYxx...
..xYYYxxYxx....
...xxxxxxx.....`,
  bow: `
.xxx.......xxx.
xhhpx.....xphhx
xhpppxxxxxppphx
xppPpPphpPpPppx
xppppPpppPppppx
xPPPPxxxxxPPPPx
.xxxxPp.pPxxxx.
...xPpx.xpPx...
..xPPx...xPPx..
.xPPPx...xPPPx.
.xpxx.....xxpx.
..x.........x..`,
  whale: `
......b.b.b..........
.......bbb...........
........b............
.....xxxxxxx.........
...xxbbwwbbbxx.......
..xbbbwwbbbbbbx..x.x.
.xbbbbbbbbbbbbBx.xbx.
xbbbbbbbbbbbbbBx.xbx.
xbbbxbbbbbbbbBBxxbBx.
xbbbxbwbbbbbbbBBBbx..
xwpppwwwwbbbbBBBxx...
.xwwwwwwwwbbBBxx.....
..xxwwwwwwwwxx.......
....xxxxxxxx.........`,
  berry: `
....G..G..G....
....gGGgGGg....
..xxxgggggxxx..
.xppGgggggGPrx.
xppGGpPGPPGGPrx
xpwwpPPPPPPPPrx
xpwppyPPPyPPPrx
xppyPPPPPPPyPrx
.xPPPPPyPPPPrrx
.xPPyPPPPPyrrx.
..xPPPPyPPrrx..
...xPyPPPyrx...
....xPrrrRx....
.....xrrRx.....
......xxx......`,
  heart: `
..xxxx...xxxx..
.xppPPx.xPPPPx.
xpwwppPxPPPPPrx
xpwppPPPPPPPPrx
xpppPPPPPPPPrrx
xppPPPPPPPPrrrx
.xPPPPPPPPrrRx.
..xPPPPPPrrRx..
...xPPPPrrRx...
....xPPrrRx....
.....xrrRx.....
......xRx......
.......x.......`,
  star: `
......xxx......
.....xyyyx.....
.....xuwyx.....
....xuuuyyx....
xxxxuyyyyyyxxxx
xwuyyyyyyyyyyYx
.xy yyyyyyyyyYx.
..xyyxyyyxyYx..
...xyxyyyxyx...
...xyoYYYoyx...
..xyyyyyyyYYx..
..xyyYxxxYYYx..
..xYxx...xxYx..
..xx.......xx..`.replace(' ', ''),
  cat: `
.xx.........xx.
.xox.......xox.
.xfox.....xfox.
.xffxxxxxxxffx.
.xfffoofoooffx.
xwffffofofffffx
xwwfffffffffwfx
xwwxwwwwwwwxwwx
xwwxwwwxwwwxwwx
xppwwwxwxwwwppx
.xwwwwwwwwwwwx.
..xxwwwwwwwxx..
....xxxxxxx....`,
  cherry: `
..........xx...
.........xGx...
....xxxxxGGxxx.
...xggggGxGxGgx
..xGGGGGxxGxxxx
..xxxxxx.xGx...
.....xGx..xGx..
....xGx...xGx..
..xxxxxx..xGx..
.xpwwPrx.xxxx..
xrwPPPrxxpwPrx.
xrPPPrrxrwPPPrx
xrrrrrRxrPPrrrx
.xrrRRx.xrrrRRx
..xxxx...xxxxx.`,
  flower: `
.....xxxxx.....
....xwwwwwx....
....xwwwwwx....
.xxxxwwwwwxxxx.
xwwwwwxxxwwwwwx
xwwwwxyyyxwwwwx
xwwwxyuyyyxwwwx
xwwwxyyyyYxwwwx
xwwwwxYYYxwwwwx
.xxxxwxxxwxxxx.
..xwwwwwwwwwx..
.xwwwwwwwwwwwx.
.xwwwssxsswwwx.
..xxxx..xxxxx..`,
  clover: `
..xxxx...xxxx..
.xggggx.xggggx.
xgwggGgxgwggggx
xggggGgxggggGgx
xgggggGxgggGGGx
.xggggGxggGGGx.
..xxxxgGgxxxx..
.xggggGGGggggx.
xggggGGxggggggx
xgggGGgxggggGGx
xggGGGxxGggGGGx
.xGGGx.xGxGGGx.
..xxx..xGxxxx..
........xGx....
.........xx....`,
  bear: `
.xxx.......xxx.
xfffx.....xfffx
xfotxxxxxxxfofx
xfofffffffffofx
.xfffffffffffx.
.xfffffffffffx.
xfffxfffffxfffx
xfffxfcc cfxfffx
xffpfccxccfpffx
.xfffcccccfffx.
..xxfffffffxx..
....xxxxxxx....`.replace(' ', ''),
  planet: `
......xxxxxx.....
....xxwwllllxx...
...xwlldddlllx.xx
..xllldddlllxxyYx
..xlllddllxxuyYx.
..xdllllxxuyYxx..
.xxdlxxxuyYxxlx..
xyxxxuyYYxxdddx..
xyuyYYxxxddddx...
xYYxxdddddddx....
.xx..xxxxxxx.....`,
  spark: `
...v...
...y...
..vyv..
vyyuyyv
..vyv..
...y...
...v...`,
  petal: `
..mmp.
.mhhpm
mhpppm
mppm..
.mm...`,
}
export function icon(id, colors) {
  return '<span class="icon ' + id + '">' + bitmap(art[id], colors) + '</span>'
}
