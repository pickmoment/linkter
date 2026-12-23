import { icon } from '../art/icons.js'
import { receive } from '../receive.js'
import { encodeLetter } from '../link/codec.js'
import { remember, letterURL, historyEnabled } from '../mail.js'

export function dialog(title, html) {
  const el = document.createElement('dialog')
  el.setAttribute('aria-label', title)
  el.innerHTML = `<div class="titlebar">${icon('mail')}${title}<button class="close-box" aria-label="닫기">×</button></div>
    <div class="dialog-body">${html}</div>`
  el.querySelector('.close-box').onclick = () => el.close()
  el.onclose = () => el.remove()
  document.body.append(el)
  el.showModal()
  return el
}

export function ask(title, message, action, callback) {
  const el = dialog(
    title,
    '<p>' +
      message +
      '</p><div class="buttons"><button class="btn">취소</button><button class="btn primary">' +
      action +
      '</button></div>',
  )
  el.querySelector('.btn').onclick = () => el.close()
  el.querySelector('.primary').onclick = () => {
    el.close()
    callback()
  }
}
export function preview(letter) {
  const el = document.createElement('dialog')
  el.className = 'preview'
  el.setAttribute('aria-label', '미리보기')
  el.innerHTML = `<button class="compose-link" title="편집으로 돌아가기" aria-label="편집으로 돌아가기">${icon('pen')}</button><div class="reading"></div>`
  receive(el.querySelector('.reading'), letter)
  el.querySelector('button').onclick = () => el.close()
  el.onclose = () => el.remove()
  document.body.append(el)
  el.showModal()
}
export function setPassword(value, save) {
  if (!crypto.subtle) {
    dialog('비밀번호 설정', '암호화하려면 HTTPS 또는 localhost에서 열어 주세요.')
    return
  }
  const el = dialog(
    '비밀번호 설정',
    `
    <form class="password">
      <label>비밀번호<input class="dialog-input" type="password" required maxlength="128" autocomplete="new-password" placeholder="비밀번호를 입력하세요"></label>
      <label><input type="checkbox"> 비밀번호 보기</label>
      <p>긴 비밀번호를 권장해요. 잊으면 복구할 수 없으니 받는 분께 따로 알려주세요.</p>
      <div class="buttons">${value ? '<button type="button" class="btn">설정 해제</button>' : ''}<button class="btn primary">설정하기</button></div>
    </form>`,
  )
  const field = el.querySelector('.dialog-input')
  field.value = value
  field.focus()
  el.querySelector('[type=checkbox]').onchange = (e) => {
    field.type = e.target.checked ? 'text' : 'password'
  }
  if (value)
    el.querySelector('[type=button]').onclick = () => {
      save('')
      el.close()
    }
  el.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    if (!field.value.trim()) {
      field.setCustomValidity('공백 이외의 문자를 입력해 주세요.')
      field.reportValidity()
      field.oninput = () => field.setCustomValidity('')
      return
    }
    save(field.value)
    el.close()
  }
}
export async function share(letter, password) {
  const el = dialog('링크 만들기', '<div class="share" role="status">편지를 담고 있어요...</div>')
  const body = el.querySelector('.share')
  try {
    const token = await encodeLetter(letter, password)
    const href = letterURL(token)
    body.innerHTML = `<h2>편지 링크가 만들어졌어요!</h2>
      <p>${password ? '암호화된 편지예요. 비밀번호는 따로 전달해 주세요.' : '링크가 있는 사람은 누구나 읽을 수 있어요.'}</p>
      <input readonly class="dialog-input" aria-label="편지 링크">
      <small>링크 길이 ${href.length}자${href.length > 2000 ? ' · 링크가 잘리지 않도록 주의하세요.' : ''}</small>
      ${['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ? '<p class="error">로컬 테스트용 주소예요. 다른 기기로 보내려면 앱을 먼저 배포해 주세요.</p>' : ''}
      <button class="btn primary">${icon('link')} 링크 복사</button><small class="save-info"></small>`
    const input = body.querySelector('input')
    input.value = href
    input.onclick = () => input.select()
    const button = body.querySelector('button')
    const note = body.querySelector('.save-info')
    try {
      if (historyEnabled()) note.textContent = '복사한 링크는 이 브라우저의 보낸 편지에 저장됩니다.'
    } catch {
      /* Copy still works without browser storage. */
    }
    function copied() {
      const result = remember('sent', token)
      button.textContent = '복사 완료!'
      note.textContent = {
        saved: '보낸 편지에 저장했습니다.',
        disabled: '편지함 자동 저장이 꺼져 있습니다.',
        failed: '링크를 복사했지만 편지함에 저장하지 못했습니다.',
      }[result]
    }
    input.oncopy = () => {
      if (input.selectionStart === 0 && input.selectionEnd === href.length) copied()
    }
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(href)
        copied()
      } catch {
        input.select()
        button.textContent = '선택한 링크를 복사해 주세요'
      }
    }
  } catch {
    body.textContent = '링크를 만들 수 없어요. 문자 입력이나 HTTPS 연결을 확인해 주세요.'
  }
}
export function help() {
  dialog(
    '사용 안내',
    `<div class="help-text"><h2>Linkter</h2>
    <p>편지지나 카드를 고른 뒤 세부 꾸미기에서 그림, 테두리, 본문 무늬를 바꿔 보세요. 글씨체를 누르면 쓴 문장으로 서체를 비교할 수 있습니다.</p>
    <p>봉투를 누르면 편지를 꺼냅니다. 카드는 가운데를 눌러 뒤집을 수 있습니다. 긴 편지는 양쪽 가장자리를 누르거나 좌우로 쓸어 넘겨 주세요. 키보드 방향키도 사용할 수 있습니다.</p>
    <p>개봉 · 넘김 · 소리에서 동작과 효과음을 따로 고를 수 있습니다. 재생 버튼으로 한 장짜리 편지에서도 넘김을 시험해 보세요. 기본은 무음입니다.</p>
    <p>미리보기로 확인한 뒤 링크를 만들어 보내세요. 내용이 길수록 링크도 길어져요.</p>
    <p>편지는 서버에 저장되지 않아요. 발송한 링크는 취소하거나 수정할 수 없어요. 비밀 편지는 비밀번호를 설정해 주세요.</p>
    <p>편지함은 이 브라우저에서 복사한 발신 링크와 읽은 수신 링크를 보관합니다. 다른 기기와 동기화되지 않으며 브라우저 데이터를 지우면 사라집니다. 공용 기기에서는 편지함 자동 저장을 꺼 주세요.</p>
    <p>기기를 옮길 때는 편지함에서 내보내기를 눌러 JSON 파일을 저장하고 새 기기에서 불러오세요. 받은 편지, 보낸 편지, 중요 표시와 임시 편지가 함께 옮겨집니다. 이미 보관한 편지는 그대로 유지됩니다.</p>
    <p>비밀 편지를 다시 읽을 때는 비밀번호가 필요합니다. 임시저장은 암호화되지 않으며 비밀번호도 저장하지 않습니다.</p></div>`,
  )
}
