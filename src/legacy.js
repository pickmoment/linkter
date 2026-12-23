import './style/legacy-fonts.css'
import './style/legacy.css'
import { papers, effects, fonts } from './legacyCatalog.js'

import { icon } from './art/sprites.js'
import { postage, vignette } from './art/stationery.js'

function particles(effect) {
  if (effect === 'still') return ''
  const sprite = { glitter: 'spark', love: 'heart', petals: 'petal' }[effect]
  return Array.from(
    { length: 10 },
    (_, i) => '<i style="--i:' + i + '">' + icon(sprite) + '</i>',
  ).join('')
}

function dress(sheet, letter) {
  const theme = papers[letter.paper][0]
  const effect = effects[letter.effect][0]
  sheet.className = 'sheet theme-' + theme + ' font-' + fonts[letter.font][0]
  sheet.querySelector('.vignette').innerHTML = vignette(theme)
  sheet.querySelector('.postage').innerHTML = postage(letter.stamp)
  const layer = sheet.querySelector('.particles')
  layer.className = 'particles ' + effect
  layer.innerHTML = particles(effect)
}

export function makeSheet(letter) {
  const sheet = document.createElement('article')
  sheet.setAttribute('aria-label', '편지')
  sheet.innerHTML = `
    <div class="surface">
      <div class="postage"></div>
      <div class="salute"><b>To.</b> <span data-key="to"></span></div>
      <div class="lines" data-key="message"></div>
      <div class="signature"><div class="vignette" aria-hidden="true"></div><div class="salute"><b>From.</b> <span data-key="from"></span></div></div>
    </div>
    <div class="particles" aria-hidden="true"></div>`
  for (const node of sheet.querySelectorAll('[data-key]')) {
    const key = node.dataset.key
    if (key !== 'message' && !letter[key]) {
      node.parentElement.classList.add('absent')
    } else {
      node.textContent = letter[key]
      node.dir = 'auto'
    }
  }
  dress(sheet, letter)
  return sheet
}
