import { papers, effects, fonts, limits, isCard, artOf, partsOf } from './catalog.js'
import { postmark } from './art/postage.js'

function particles(effect) {
  if (effect === 'still') return ''
  const count = { rain: 32, confetti: 22, stars: 18 }[effect] ?? 12
  return Array.from({ length: count }, (_, i) => '<i style="--i:' + i + '"></i>').join('')
}
export function cover(letter, miniature = false) {
  const [, , layout, title] = papers[letter.paper]
  const face = document.createElement(miniature ? 'span' : 'button')
  face.className =
    (miniature ? 'mini' : 'card-face') + ' card-print art-' + artOf(letter) + ' ' + layout
  face.dataset.frame = partsOf(letter).frame
  if (!miniature) {
    face.type = 'button'
    face.setAttribute('aria-label', '카드 뒤집기')
    if (title) face.setAttribute('aria-description', title)
  }
  face.innerHTML = '<span>' + title + '</span>'
  return face
}
export function dress(sheet, letter) {
  const [original, , layout, title] = papers[letter.paper]
  const art = artOf(letter)
  const [font, , size] = fonts[letter.font]
  const effect = effects[letter.effect][0]
  sheet.className = 'page art-' + art + ' ' + layout + (isCard(letter.paper) ? ' card' : '')
  const { frame, ruling } = partsOf(letter)
  sheet.dataset.frame = frame
  sheet.dataset.ruling = ruling
  sheet.classList.toggle('custom-print', original !== art)
  sheet.style.setProperty('--script', font)
  sheet.style.setProperty('--scale', size)
  sheet.querySelector('.heading').textContent = title || ''
  sheet.querySelector('.post').innerHTML = postmark(letter.stamp)
  const layer = sheet.querySelector('.fall')
  layer.className = 'fall ' + effect
  layer.innerHTML = particles(effect)
}
export function makeSheet(letter, editing = false) {
  const sheet = document.createElement('article')
  sheet.setAttribute('aria-label', '편지')
  sheet.innerHTML = `<div class="post"></div>
 <div class="heading" aria-hidden="true"></div>
 <div class="address-line"><b>To.</b><span data-key="to"></span></div>
 <div class="body-text" data-key="message"></div>
 <div class="address-line sender"><b>From.</b><span data-key="from"></span></div>
 <div class="fall" aria-hidden="true"></div>`
  const labels = { to: '받는 사람', message: '전하고 싶은 마음을 적어보세요.', from: '보내는 사람' }
  for (const node of sheet.querySelectorAll('[data-key]')) {
    const key = node.dataset.key
    if (editing) {
      const field = document.createElement(key === 'message' ? 'textarea' : 'input')
      field.placeholder = labels[key]
      field.name = key
      field.maxLength = limits[key]
      field.setAttribute('aria-label', key === 'message' ? '편지 내용' : labels[key])
      field.value = letter[key]
      node.append(field)
    } else if (key !== 'message' && !letter[key]) node.parentElement.style.visibility = 'hidden'
    else {
      node.textContent = letter[key]
      node.dir = 'auto'
    }
  }
  dress(sheet, letter)
  return sheet
}
