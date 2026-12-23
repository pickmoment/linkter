import { icon } from './art/icons.js'
import { defaultMotion } from './catalog.js'
import { turnPage } from './motion.js'
import './style/pages.css'

// Keep the paper edges outside the text layout, even on a small screen.
function paperStack(sheet, step) {
  const stack = document.createElement('div')
  stack.className = 'paper-stack'
  stack.setAttribute('aria-hidden', 'true')
  const theme = Array.from(sheet.classList).find((name) => name.startsWith('art-'))
  if (theme) stack.classList.add(theme)
  const layers = []
  for (const side of [-1, 1]) {
    for (let depth = 3; depth > 0; depth--) {
      const leaf = document.createElement('div')
      leaf.dataset.side = side
      leaf.style.setProperty('--side', side)
      leaf.style.setProperty('--depth', depth)
      leaf.onclick = () => step(side)
      stack.append(leaf)
      layers.push({ leaf, side, depth })
    }
  }
  return {
    node: stack,
    update(index, total) {
      for (const { leaf, side, depth } of layers) {
        const count = side === 1 ? total - index - 1 : index
        leaf.hidden = depth > count
      }
    },
  }
}

// Measure rendered text with the real font and line width. Each page is a
// lossless slice of the original; never split a combining mark or family emoji.
function splitText(body, message) {
  const offsets =
    typeof Intl.Segmenter === 'function'
      ? Array.from(
          new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(message),
          (s) => s.index,
        )
      : Array.from(message.matchAll(/./gs), (m) => m.index)
  offsets.push(message.length)
  const pages = []
  const end = offsets.length - 1
  for (let start = 0; start < end;) {
    let lo = start + 1,
      hi = end
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      body.textContent = message.slice(offsets[start], offsets[mid])
      if (body.scrollHeight <= body.clientHeight + 1) lo = mid
      else hi = mid - 1
    }
    // Prefer a nearby word boundary to breaking a word at the page turn.
    if (lo < end) {
      for (let i = lo; i > Math.max(start + 1, lo - 12, start + (lo - start) * 0.84); i--) {
        if (/\s/u.test(message[offsets[i] - 1])) {
          lo = i
          break
        }
      }
    }
    pages.push(message.slice(offsets[start], offsets[lo]))
    start = lo
  }
  return pages
}

export function paginate(stage, sheet, message, motion = defaultMotion) {
  const body = sheet.querySelector('.body-text,.lines')
  const stack = paperStack(sheet, step)
  const bar = document.createElement('div')
  bar.className = 'page-nav'
  const corner = (label) =>
    `<button aria-label="${label}">${icon('chevron')}<em aria-hidden="true"></em></button>`
  bar.innerHTML = `${corner('이전 장')}<span aria-live="polite"></span>${corner('다음 장')}`
  const [prev, next] = bar.querySelectorAll('button')
  let pages = [message],
    index = 0,
    startTouch,
    ghost
  const abort = new AbortController()
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal, capture: type === 'click' })
  function show(i) {
    index = i
    stack.update(i, pages.length)
    body.textContent = pages[i]
    sheet.classList.toggle('continued', i < pages.length - 1)
    bar.querySelector('span').textContent = i + 1 + ' / ' + pages.length
    prev.disabled = !i
    next.disabled = i === pages.length - 1
    prev.querySelector('em').textContent = prev.disabled ? '' : i
    next.querySelector('em').textContent = next.disabled ? '' : i + 2
  }
  function measure() {
    if (!sheet.isConnected) return
    ghost?.remove()
    const offset = pages.slice(0, index).join('').length
    const style = getComputedStyle(stage)
    const room = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    stage.style.setProperty('--room', Math.floor(room) + 'px')
    sheet.classList.remove('many', 'compact', 'continued')
    body.textContent = message
    const line = parseFloat(getComputedStyle(body).lineHeight)
    if (body.clientHeight < line * 2) sheet.classList.add('compact')
    if (body.scrollHeight <= body.clientHeight + 1) {
      pages = [message]
      index = 0
      bar.remove()
      stack.node.remove()
      return
    }
    sheet.classList.add('many')
    pages = splitText(body, message)
    let remaining = offset,
      i = 0
    while (i < pages.length - 1 && remaining >= pages[i].length) remaining -= pages[i++].length
    show(i)
    if (!stack.node.isConnected) stage.prepend(stack.node)
    sheet.append(bar)
  }
  function step(direction) {
    const target = index + direction
    if (target < 0 || target >= pages.length) return
    ghost?.remove()
    ghost = turnPage(sheet, motion, direction, () => show(target))
  }
  prev.onclick = () => step(-1)
  next.onclick = () => step(1)
  bar.onclick = (event) => event.stopPropagation()
  bar.onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
  }
  listen(document, 'keydown', (e) => {
    if (pages.length < 2 || e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  listen(sheet, 'click', (e) => {
    if (!e.detail || bar.contains(e.target) || pages.length < 2 || getSelection()?.toString())
      return
    const rect = sheet.getBoundingClientRect()
    const t = (e.clientX - rect.left) / rect.width
    if (t < 0.25 || t > 0.75) {
      e.stopImmediatePropagation()
      step(t < 0.25 ? -1 : 1)
    }
  })
  listen(sheet, 'touchstart', (e) => {
    startTouch = e.touches.length === 1 ? e.touches[0] : null
  })
  listen(sheet, 'touchend', (e) => {
    if (!startTouch || pages.length < 2) return
    const dx = e.changedTouches[0].clientX - startTouch.clientX
    const dy = e.changedTouches[0].clientY - startTouch.clientY
    startTouch = null
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (e.cancelable) e.preventDefault()
      step(dx < 0 ? 1 : -1)
    }
  })
  stage.classList.add('book')
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(stage)
  document.fonts.ready.then(() => {
    if (!abort.signal.aborted) measure()
  })
  function dispose() {
    observer.disconnect()
    abort.abort()
    bar.remove()
    stack.node.remove()
    stage.style.removeProperty('--room')
    ghost?.remove()
    stage.classList.remove('book')
  }
  const modal = stage.closest('dialog')
  if (modal) listen(modal, 'close', dispose)
  return dispose
}
