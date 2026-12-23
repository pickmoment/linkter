import { defaultMotion, isCard, openingNames, turnNames, soundNames, artOf } from '../catalog.js'
import { icon } from '../art/icons.js'
import { playSound, stopSound } from '../audio.js'
import { openSurface, turnPage } from '../motion.js'
import { envelope } from '../receive.js'
import { cover } from '../letter.js'
import { dialog } from './dialog.js'
import '../style/presentation.css'

function picker(key, title, names, action, glyph) {
  return `<div class="motion-picker">
    <span class="dropdown"><select name="${key}" aria-label="${title}">
      ${names.map((name, id) => '<option value="' + id + '">' + name + '</option>').join('')}
    </select>${icon('chevron')}</span>
    <button aria-label="${action}" title="${action}">${icon(glyph)}</button>
  </div>`
}

function section(key, title, names) {
  return `<section data-scene="${key}">
    <h2>${title}</h2>
    <div class="scene" inert aria-hidden="true"></div>
    ${picker(key, title + ' 동작', names, title + ' 효과 재생', 'play')}
    ${picker(key + 'Sound', title + ' 소리', soundNames, title + ' 소리 미리듣기', 'sound')}
  </section>`
}

function mountDemo(section, letter, draft) {
  const key = section.dataset.scene
  const stage = section.querySelector('.scene')
  const [motion, sound] = section.querySelectorAll('select')
  const [play, listen] = section.querySelectorAll('button')
  const card = isCard(letter.paper)
  function sample() {
    const page = document.createElement('div')
    page.className = 'sample-sheet page art-' + artOf(letter) + (card ? ' card' : '')
    page.innerHTML = '<i></i>'
    return page
  }
  let ghost
  function reset() {
    ghost?.remove()
    const first = key === 'turn' ? sample() : card ? cover(letter) : envelope({ ...letter, to: '' })
    stage.replaceChildren(first)
    motion.value = draft[key]
    sound.value = draft[sound.name]
    listen.disabled = !draft[sound.name]
    return first
  }
  for (const field of [motion, sound])
    field.onchange = () => {
      draft[field.name] = Number(field.value)
      stopSound()
      reset()
    }
  listen.onclick = () => playSound(draft[sound.name])
  play.onclick = () => {
    const first = reset()
    if (key === 'open') {
      const next = sample()
      openSurface(first, next, draft, card, () => stage.replaceChildren(next))
    } else {
      ghost = turnPage(first, draft, 1, () => first.classList.add('second'))
    }
  }
  reset()
  return reset
}

export function presentation(letter, update) {
  const draft = { ...defaultMotion, ...letter.motion }
  const modal = dialog(
    '개봉 · 넘김 · 소리',
    section('open', '개봉', openingNames(letter.paper)) +
      section('turn', '장 넘김', turnNames) +
      `<p class="motion-hint">${
        matchMedia('(prefers-reduced-motion: reduce)').matches
          ? '기기의 동작 줄이기가 켜져 있어 바로 전환됩니다.'
          : '▷ 버튼으로 동작과 소리를 함께 확인해 보세요.'
      }</p>
     <div class="buttons"><button class="btn">초기화</button><button class="btn primary">적용하기</button></div>`,
  )
  modal.className = 'presentation'
  const reset = Array.from(modal.querySelectorAll('section'), (scene) =>
    mountDemo(scene, letter, draft),
  )
  modal.querySelector('.btn').onclick = () => {
    stopSound()
    Object.assign(draft, defaultMotion)
    reset.forEach((fn) => fn())
  }
  modal.querySelector('.primary').onclick = () => {
    if (Object.values(draft).some(Boolean)) letter.motion = draft
    else delete letter.motion
    update()
    modal.close()
  }
  modal.addEventListener('close', stopSound, { once: true })
}
