import { playSound } from './audio.js'

const instant = (id) => id === 4 || matchMedia('(prefers-reduced-motion: reduce)').matches

function cloneSurface(surface) {
  const copy = surface.cloneNode(true)
  copy.querySelector('.page-nav')?.remove()
  copy.classList.remove('arriving')
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  copy.classList.add('turning-leaf')
  return copy
}

function swing(leaf, id, reverse) {
  const vertical = id === 2
  const rotate = vertical ? 'rotateX' : 'rotateY'
  const sign = vertical ? 1 : -1
  const angle = (value) => 'perspective(1500px) ' + rotate + '(' + value * sign + 'deg)'
  const transformOrigin = vertical ? 'center top' : 'left center'
  let frames = [
    { transform: angle(0), filter: 'brightness(1)' },
    { transform: angle(55), filter: 'brightness(.88)', opacity: 0.97, offset: 0.64 },
    { transform: angle(104), filter: 'brightness(.77)', opacity: 0 },
  ]
  if (id === 1)
    frames = [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-76%) rotate(-3deg)', opacity: 0.94, offset: 0.7 },
      { transform: 'translateX(-110%) rotate(-5deg)', opacity: 0 },
    ]
  if (id === 3) frames = [{ opacity: 1 }, { opacity: 0 }]
  return leaf.animate(
    frames.map((frame) => ({ ...frame, transformOrigin })),
    {
      duration: 450,
      easing: 'ease-in-out',
      direction: reverse ? 'reverse' : 'normal',
    },
  )
}

export function turnPage(sheet, motion, direction, show) {
  playSound(motion.turnSound)
  if (instant(motion.turn)) {
    show()
    return
  }
  const reverse = direction < 0
  const leaf = cloneSurface(sheet)
  sheet.parentNode.append(leaf)
  show()
  // On the way back keep the old page underneath the returning sheet.
  if (reverse) sheet.classList.add('returning')
  const animation = swing(reverse ? sheet : leaf, motion.turn, reverse)
  function remove() {
    animation.cancel()
    leaf.remove()
    sheet.classList.remove('returning')
  }
  animation.onfinish = remove
  return { remove }
}

async function animateClass(node, name, mode) {
  node.dataset.open = mode
  node.classList.add(name)
  const animation = node.getAnimations().find((a) => a.animationName)
  await animation?.finished.catch(() => {})
  node.classList.remove(name)
}

async function unfold(page) {
  const lower = cloneSurface(page)
  lower.classList.add('lower-half')
  const back = document.createElement('div')
  back.className = 'paper-back'
  lower.append(back)
  page.parentNode.append(lower)
  page.classList.add('upper-half')
  const animation = lower.animate(
    [
      { transform: 'perspective(1600px) rotateX(178deg)', filter: 'brightness(.88)' },
      { transform: 'perspective(1600px) rotateX(82deg)', filter: 'brightness(.8)', offset: 0.48 },
      { transform: 'perspective(1600px) rotateX(0deg)', filter: 'brightness(1)' },
    ],
    { duration: 680, easing: 'ease-in-out' },
  )
  await animation.finished.catch(() => {})
  page.classList.remove('upper-half')
  lower.remove()
}

export async function openSurface(current, next, motion, card, swap) {
  const mode = motion.open
  playSound(motion.openSound)
  if (instant(mode)) return swap()
  if (mode === 2 && card) {
    const closing = next.classList.contains('card-face')
    const cover = cloneSurface(closing ? next : current)
    cover.classList.add('hinged-cover')
    if (!closing) swap()
    const page = closing ? current : next
    cover.style.height = page.offsetHeight + 'px'
    page.parentNode.append(cover)
    await swing(cover, 0, closing).finished.catch(() => {})
    cover.remove()
    if (closing) swap()
    return
  }
  await animateClass(current, 'opening', mode)
  if (!current.isConnected) return
  swap()
  if (mode === 2) await unfold(next)
  else await animateClass(next, 'arriving', mode)
}
