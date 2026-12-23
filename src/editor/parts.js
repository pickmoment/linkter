import { prints, frames, rulings, partsOf, changePart } from '../catalog.js'
import { icon } from '../art/icons.js'

export function mountParts(node, letter, onChange) {
  node.innerHTML = `
 <div class="parts-heading"><strong>배경 그림</strong><button class="restore">기본값 복원</button></div>
 <div class="print-row"></div>
 <div class="part-option"><strong>테두리</strong><div class="frame-row"></div></div>
 <div class="part-option"><strong>본문</strong><div class="ruling-row"></div></div>`
  const reset = node.querySelector('.restore')
  function render() {
    const parts = partsOf(letter)
    for (const button of node.querySelectorAll('[data-part]')) {
      button.setAttribute('aria-pressed', parts[button.dataset.part] === Number(button.value))
    }
    reset.disabled = !letter.parts
  }
  reset.onclick = () => {
    delete letter.parts
    onChange()
  }
  function row(key, names) {
    const host = node.querySelector('.' + key + '-row')
    names.forEach((name, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.part = key
      button.value = i
      button.title = name
      button.setAttribute('aria-label', name)
      if (key === 'print') {
        button.className = 'art-' + prints[i][0]
        button.innerHTML = icon('check')
      } else button.textContent = name
      button.onclick = () => {
        changePart(letter, key, i)
        onChange()
      }
      host.append(button)
    })
  }
  row(
    'print',
    prints.map(([, name]) => name),
  )
  row('frame', frames)
  row('ruling', rulings)
  return render
}
