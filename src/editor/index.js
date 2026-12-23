import '../style/editor.css'
import { blank, limits } from '../catalog.js'
import { makeSheet, dress } from '../letter.js'
import { desktop } from './desktop.js'
import { mountControls } from './controls.js'
import { ask, help, preview, setPassword, share } from './dialog.js'
import { saveDraft } from './drafts.js'
import { openMailbox } from './mailbox.js'

export function mountEditor(app) {
  desktop(app)
  const get = (selector) => app.querySelector(selector)
  let letter,
    sheet,
    timer,
    password = ''
  function notify(text) {
    const toast = get('.toast')
    toast.textContent = text
    clearTimeout(timer)
    timer = setTimeout(() => (toast.textContent = ''), 2700)
  }
  function updatePassword(value) {
    password = value
    get('[data-action=password]').setAttribute('aria-pressed', String(Boolean(value)))
  }
  function count() {
    get('output').textContent =
      letter.message.length + ' / ' + limits.message.toLocaleString('ko-KR')
  }
  function compose(data) {
    letter =
      data.paper < 8 ? { ...blank(), to: data.to, from: data.from, message: data.message } : data
    if (data.paper < 8) notify('이전 임시 편지의 내용을 새 편지지에 옮겼습니다.')
    updatePassword('')
    sheet = makeSheet(letter, true)
    get('.paper-area').replaceChildren(sheet)
    sheet.oninput = ({ target }) => {
      letter[target.name] = target.value
      count()
    }
    count()
    mountControls(get('.settings'), letter, () => dress(sheet, letter))
  }
  function confirmReplace(callback) {
    if (letter.message || letter.from || letter.to || password) {
      ask('편지 쓰기', '작성 중인 편지를 지우고 계속할까요?', '계속하기', callback)
    } else callback()
  }
  function save() {
    try {
      saveDraft(letter)
      notify('임시보관함에 저장했어요.')
    } catch {
      notify('브라우저에 저장할 수 없어요.')
    }
  }
  const actions = {
    new: () => confirmReplace(() => compose(blank())),
    mailbox: () =>
      openMailbox((data, close) =>
        confirmReplace(() => {
          close()
          compose(data)
        }),
      ),
    help,
    save: () =>
      password
        ? ask(
            '임시저장',
            '이 브라우저에 편지 내용이 암호화 없이 저장됩니다. 저장할까요?',
            '저장',
            save,
          )
        : save(),
    password: () => setPassword(password, updatePassword),
    preview: () => preview(letter),
    share: () => {
      if (!letter.message.trim()) {
        get('textarea').focus()
        notify('편지 내용을 먼저 적어주세요.')
        return
      }
      share(letter, password)
    },
  }
  app.addEventListener('click', (e) =>
    actions[e.target.closest('[data-action]')?.dataset.action]?.(),
  )
  compose(blank())
}
