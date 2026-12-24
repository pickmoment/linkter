import { papers, fonts, stamps, effects, isCard } from '../catalog.js'
import { icon } from '../art/icons.js'
import { stamp } from '../art/postage.js'
import { cover } from '../letter.js'
import { dialog } from './dialog.js'
import { mountParts } from './parts.js'
import { presentation } from './presentation.js'
import '../style/parts.css'
export function mountControls(panel, letter, onChange) {
  panel.innerHTML = `
 <div class="tabset"><button>편지지</button><button>카드</button><button>세부 꾸미기</button></div>
 <div class="samples"></div>
 <div class="parts" hidden></div>
 <div class="stamps">
   <div class="stamp-heading"><h2>우표 <small></small></h2>
   <button class="open-collection" aria-haspopup="dialog">${icon('gallery')}명화 컬렉션${icon('chevron')}</button></div>
   <div class="stamp-row"></div>
 </div>
 <div class="option">${icon('font')}글씨체<button class="font-button" aria-label="글씨체 선택"></button></div>
 <label class="option">${icon('star')}배경 효과<span class="dropdown"><select id="effect" aria-label="배경 효과">${effects.map(([, name], i) => '<option value="' + i + '">' + name + '</option>').join('')}</select>${icon('chevron')}</span></label>
 <button class="option motion-settings" aria-label="개봉 · 넘김 · 소리" aria-haspopup="dialog">${icon('sheets')}개봉 · 넘김 · 소리<span></span>${icon('chevron')}</button>`
  const get = (selector) => panel.querySelector(selector)
  const tabs = panel.querySelectorAll('.tabset button')
  const motion = get('.motion-settings')
  const collection = get('.open-collection')
  motion.onclick = () => presentation(letter, update)
  const selected = { true: 14, false: 8 }
  const customByPaper = new Map()
  const renderParts = mountParts(get('.parts'), letter, update)
  function choosePaper(id) {
    if (id === letter.paper) return
    letter.paper = id
    if (customByPaper.has(id)) letter.parts = customByPaper.get(id)
    else delete letter.parts
  }
  function update() {
    selected[isCard(letter.paper)] = letter.paper
    if (letter.parts) customByPaper.set(letter.paper, letter.parts)
    else customByPaper.delete(letter.paper)
    tabs[2].classList.toggle('customized', !!letter.parts)
    get('.stamps small').textContent = stamps[letter.stamp][1]
    collection.classList.toggle('selected', !!stamps[letter.stamp][2])
    motion.querySelector('span').textContent = !letter.motion
      ? '기본 설정'
      : letter.motion.openSound || letter.motion.turnSound
        ? '소리 켜짐'
        : '동작 변경'
    renderParts()
    for (const item of panel.querySelectorAll('[data-key]')) {
      item.setAttribute('aria-pressed', letter[item.dataset.key] === Number(item.value))
    }
    onChange()
  }
  function choice(key, id, name, html) {
    const btn = document.createElement('button')
    btn.title = name
    btn.setAttribute('aria-label', name)
    btn.dataset.key = key
    btn.value = id
    btn.innerHTML = html
    btn.onclick = () => {
      if (key === 'paper') choosePaper(Number(id))
      else letter[key] = Number(id)
      update()
    }
    return btn
  }
  function samples(custom = false) {
    const cards = isCard(letter.paper)
    const gallery = get('.samples')
    gallery.replaceChildren()
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', i === (custom ? 2 : Number(cards))))
    gallery.hidden = custom
    get('.parts').hidden = !custom
    if (custom) return
    for (const [id, [art, name, layout]] of Object.entries(papers)) {
      if (isCard(id) !== cards) continue
      const btn = choice('paper', id, name, `<i>${icon('check')}</i>`)
      if (cards) btn.prepend(cover({ paper: id }, true))
      else btn.insertAdjacentHTML('afterbegin', `<span class="mini art-${art} ${layout}"></span>`)
      gallery.append(btn)
    }
  }
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        if (i < 2) choosePaper(selected[!!i])
        samples(i === 2)
        update()
      }),
  )
  // Keep the empty slot last without renumbering saved stamps.
  const row = get('.stamp-row')
  for (const [i, [art, name, artist]] of stamps.entries()) {
    if (artist) continue
    const button = choice('stamp', i, name, stamp(i) || icon('none'))
    if (art === 'none') button.className = 'empty'
    row.insertBefore(button, row.querySelector('.empty'))
  }
  collection.onclick = () => {
    const modal = dialog(
      '명화 우표 컬렉션',
      `
      <div class="collection-groups" role="group" aria-label="우표 모음"></div>
      <div class="art-stamps"></div>`,
    )
    const groups = modal.querySelector('.collection-groups')
    const list = modal.querySelector('.art-stamps')
    function show(group) {
      for (const tab of groups.children) tab.setAttribute('aria-pressed', tab.textContent === group)
      list.replaceChildren()
      for (const [i, [, name, artist, original, collectionName]] of stamps.entries()) {
        if (collectionName !== group) continue
        const button = choice(
          'stamp',
          i,
          name,
          stamp(i) + `<strong>${name}</strong><small>${artist} 〈${original}〉</small>`,
        )
        button.setAttribute('aria-pressed', letter.stamp === i)
        button.setAttribute('aria-description', artist + ' 〈' + original + '〉')
        button.addEventListener('click', () => modal.close())
        list.append(button)
      }
    }
    for (const group of ['한국 명화', '세계 명화 1', '세계 명화 2']) {
      const tab = document.createElement('button')
      tab.textContent = group
      tab.onclick = () => show(group)
      groups.append(tab)
    }
    show(stamps[letter.stamp][4] ?? '한국 명화')
  }
  const fontButton = get('.font-button')
  const label = () => {
    fontButton.innerHTML = fonts[letter.font][1] + icon('chevron')
    fontButton.style.fontFamily = fonts[letter.font][0]
  }
  label()
  fontButton.onclick = () => {
    const modal = dialog('글씨체 선택', '<div class="font-list"></div>')
    const list = modal.querySelector('.font-list')
    fonts.forEach(([family, name, scale], id) => {
      const option = document.createElement('button')
      option.setAttribute('aria-pressed', id === letter.font)
      option.innerHTML = '<small>' + name + '</small><span></span>' + icon('check')
      const line = option.querySelector('span')
      line.style.fontFamily = family
      line.style.fontSize = 18 * scale + 'px'
      line.textContent = letter.message.trim().split('\n')[0] || '당신에게 보내는 편지'
      option.onclick = () => {
        letter.font = id
        label()
        update()
        modal.close()
      }
      list.append(option)
    })
  }
  const effect = get('#effect')
  effect.value = letter.effect
  effect.onchange = () => {
    letter.effect = Number(effect.value)
    update()
  }
  samples()
  update()
}
