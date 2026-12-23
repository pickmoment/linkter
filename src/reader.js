import { isLocked, decodeLetter } from './link/codec.js'
import { receive } from './receive.js'
import { icon } from './art/icons.js'
import { remember } from './mail.js'

export async function openLink(app, token) {
  app.className = 'reading'
  const onRead = app.id === 'app' ? () => remember('received', token) : undefined
  try {
    if (!isLocked(token)) {
      await receive(app, await decodeLetter(token), onRead)
      return
    }
    if (!crypto.subtle) throw Error('HTTPS 주소에서 열어 주세요.')
    app.innerHTML = `<form class="gate">
      ${icon('lock')}<h1>비밀 편지가 도착했어요</h1>
      <input type="password" placeholder="비밀번호" aria-label="비밀번호" required maxlength="128">
      <p role="alert"></p><button class="btn primary">편지 열기</button>
    </form>`
    const form = app.firstElementChild
    form.onsubmit = async (e) => {
      e.preventDefault()
      const button = form.querySelector('button')
      button.disabled = true
      const field = form.querySelector('input')
      try {
        await receive(app, await decodeLetter(token, field.value), onRead)
      } catch {
        form.querySelector('p').textContent = '비밀번호 또는 링크를 확인해 주세요.'
        field.select()
        button.disabled = false
      }
    }
  } catch {
    app.innerHTML =
      '<p class="gate">' +
      (!crypto.subtle && isSecureContext === false
        ? '주소와 HTTPS 연결을 확인해 주세요.'
        : '편지를 열 수 없어요. 링크 전체가 맞는지 확인해 주세요.') +
      '</p>'
  }
}
