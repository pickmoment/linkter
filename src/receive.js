import { isCard, artOf, defaultMotion } from './catalog.js'
import { openSurface } from './motion.js'
import { stopSound } from './audio.js'
import { makeSheet, cover } from './letter.js'
import { icon } from './art/icons.js'
import { paginate } from './paginate.js'
import './style/receive.css'

export function envelope(letter) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'envelope art-' + artOf(letter)
  button.setAttribute('aria-label', '봉투 열기')
  button.innerHTML = `<span class="insert"></span><span class="pocket"></span>
 <span class="flap"><span class="wax">L</span></span><span class="address"></span>`
  button.querySelector('.address').textContent = letter.to ? letter.to + ' 님께' : 'For you'
  return button
}
function addComposeLink(stage) {
  if (stage.id !== 'app' || document.querySelector('.compose-link')) return
  const link = document.createElement('a')
  link.className = 'compose-link'
  link.href = location.origin + location.pathname
  link.title = '새 편지 쓰기'
  link.setAttribute('aria-label', link.title)
  link.innerHTML = icon('pen')
  stage.after(link)
}
export async function receive(stage, letter, onRead) {
  if (letter.paper < 8) {
    const legacy = await import('./legacy.js')
    const page = legacy.makeSheet(letter)
    stage.replaceChildren(page)
    paginate(stage, page, letter.message)
    addComposeLink(stage)
    onRead?.()
    return
  }
  const card = isCard(letter.paper)
  const motion = letter.motion ?? defaultMotion
  stage.closest('dialog')?.addEventListener('close', stopSound, { once: true })
  const face = card ? cover(letter) : envelope(letter)
  const page = makeSheet(letter)
  let dispose
  let busy = false
  async function turn(current, next) {
    if (busy || (current.contains(getSelection()?.anchorNode) && getSelection()?.toString())) return
    busy = true
    await openSurface(current, next, motion, card, () => {
      dispose?.()
      dispose = undefined
      stage.replaceChildren(next)
      addComposeLink(stage)
      if (next === page && stage.isConnected) {
        dispose = paginate(stage, page, letter.message, motion)
        onRead?.()
        onRead = undefined
      }
      stage.closest('dialog')?.scrollTo(0, 0)
      if (stage.id === 'app') window.scrollTo(0, 0)
      if (next.tabIndex === 0) next.focus({ preventScroll: true, focusVisible: false })
    })
    busy = false
  }
  face.onclick = () => turn(face, page)
  if (card) {
    page.tabIndex = 0
    page.setAttribute('aria-label', '카드 뒷면, 누르면 앞면 보기')
    page.onclick = () => turn(page, face)
    page.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        turn(page, face)
      }
    }
  }
  stage.replaceChildren(face)
}
