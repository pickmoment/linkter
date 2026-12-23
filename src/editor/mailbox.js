import '../style/mailbox.css'
import { icon } from '../art/icons.js'
import { papers, artOf } from '../catalog.js'
import { decodeLetter, isLocked } from '../link/codec.js'
import {
  mail,
  historyEnabled,
  setHistoryEnabled,
  starMail,
  removeMail,
  letterURL,
} from '../mail.js'
import { drafts, removeDraft } from './drafts.js'
import { createBackup, readBackup, mergeBackup } from './backup.js'
import { dialog, ask } from './dialog.js'

const boxes = {
  received: ['받은 편지', '링크에서 직접 열어 본 편지와 카드입니다.'],
  sent: ['보낸 편지', '작성 후 링크를 복사한 기록입니다. 실제 전송 여부는 알 수 없습니다.'],
  drafts: ['임시보관함', '임시저장한 편지입니다. 선택하면 이어서 쓸 수 있습니다.'],
}
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

async function describe(entry) {
  const locked = entry.token && isLocked(entry.token)
  if (locked)
    return { ...entry, locked: true, title: '비밀 편지', summary: '열려면 비밀번호가 필요합니다.' }
  const letter = entry.letter || (await decodeLetter(entry.token))
  const incoming = entry.box === 'received'
  const person = incoming ? letter.from : letter.to
  const title = person.trim()
    ? (incoming ? 'From. ' : 'To. ') + person
    : papers[letter.paper]?.[1] || '이름 없는 편지'
  return { ...entry, letter, title, summary: letter.message.trim() || '내용 없음' }
}

async function reopen(token) {
  const el = document.createElement('dialog')
  el.className = 'preview'
  el.setAttribute('aria-label', '보관한 편지')
  el.innerHTML = `<button class="compose-link" aria-label="편지함으로 돌아가기" title="편지함으로 돌아가기">${icon('back')}</button><div></div>`
  el.querySelector('button').onclick = () => el.close()
  el.onclose = () => el.remove()
  document.body.append(el)
  el.showModal()
  const { openLink } = await import('../reader.js')
  await openLink(el.querySelector('div'), token)
}

function tool(name, title, action) {
  const button = document.createElement('button')
  button.className = 'tool ' + name
  button.title = title
  button.setAttribute('aria-label', title)
  button.innerHTML = icon(name)
  button.onclick = action
  return button
}

function summary(backup) {
  const received = backup.mail.filter((row) => row.box === 'received').length
  return `받은 편지 ${received}통 · 보낸 편지 ${backup.mail.length - received}통 · 임시 편지 ${backup.drafts.length}통`
}

function download(backup) {
  const file = new Blob([JSON.stringify(backup)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'linkter-mailbox-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function openMailbox(load) {
  const el = dialog(
    '편지함',
    `
 <div class="mail-tabs">${Object.entries(boxes)
   .map(
     ([key, [title]]) =>
       `<button data-box="${key}" aria-label="${title}">${title} <span></span></button>`,
   )
   .join('')}</div>
 <p class="mail-hint"></p>
 <div class="mail-tools"><label>${icon('search')}<input type="search" aria-label="편지 검색" placeholder="이름이나 내용 검색"></label>
 <button class="important" aria-pressed="false">${icon('favorite')}중요</button></div>
 <div class="mail-list"></div>
 <div class="mail-foot">
 <button class="export-mail">${icon('download')}내보내기</button>
 <button class="import-mail">${icon('upload')}불러오기</button>
 <input type="file" accept=".json,application/json" aria-label="편지함 백업 파일" hidden>
 <label><input type="checkbox"> 자동 저장</label></div>
 <small role="status">이 브라우저에만 보관됩니다.</small>`,
  )
  el.classList.add('mailbox')
  const get = (s) => el.querySelector(s)
  const list = get('.mail-list')
  const search = get('input[type=search]')
  const important = get('.important')
  const note = get('[role=status]')
  const automatic = get('input[type=checkbox]')
  const tabs = el.querySelectorAll('[data-box]')
  let active,
    rows = [],
    revision = 0
  const failed = () => {
    note.textContent = '브라우저 저장 공간을 확인해 주세요.'
  }
  function update(action) {
    try {
      action()
      refresh()
    } catch {
      failed()
    }
  }
  function remove(entry) {
    const draft = entry.box === 'drafts'
    ask(
      '편지 삭제',
      draft
        ? '이 임시 편지를 삭제할까요?'
        : '이 브라우저의 편지함에서 삭제할까요? 공유한 링크는 계속 열립니다.',
      '삭제',
      () => update(() => (draft ? removeDraft(entry) : removeMail(entry.token))),
    )
  }
  async function copy(token) {
    const href = letterURL(token)
    try {
      await navigator.clipboard.writeText(href)
      note.textContent = '링크를 복사했습니다.'
    } catch {
      const fallback = dialog(
        '링크 복사',
        '<p>선택한 링크를 복사해 주세요.</p><input class="dialog-input" aria-label="보관한 편지 링크" readonly>',
      )
      const input = fallback.querySelector('input')
      input.value = href
      input.select()
    }
  }
  function makeRow(entry) {
    const draft = entry.box === 'drafts'
    const row = document.createElement('div')
    row.className = 'mail-row'
    if (!draft) {
      const toggle = tool('favorite', '중요 표시', () =>
        update(() => starMail(entry.token, !entry.starred)),
      )
      toggle.setAttribute('aria-pressed', !!entry.starred)
      row.append(toggle)
    }
    const open = document.createElement('button')
    open.className = 'open-mail'
    open.innerHTML =
      '<span class="mail-art"></span><span class="mail-meta"><strong></strong><span></span><time></time></span>'
    const art = open.querySelector('.mail-art')
    if (entry.locked) art.innerHTML = icon('lock')
    else art.classList.add('art-' + (entry.letter.paper < 8 ? 'linen' : artOf(entry.letter)))
    open.querySelector('strong').textContent = entry.title
    open.querySelector('.mail-meta span').textContent = entry.summary
    open.querySelector('time').textContent = dateFormat.format(entry.time)
    open.onclick = () => (draft ? load(entry.letter, () => el.close()) : reopen(entry.token))
    row.append(open)
    if (!draft) row.append(tool('link', '링크 복사', () => copy(entry.token)))
    row.append(tool('trash', '삭제', () => remove(entry)))
    return row
  }
  function filter() {
    const q = search.value.trim().toLowerCase()
    const starred = important.getAttribute('aria-pressed') === 'true'
    const visible = rows.filter((row) => {
      if (starred && !row.starred) return false
      const values = [row.title, row.summary, row.letter?.to, row.letter?.from]
      return values.join(' ').toLowerCase().includes(q)
    })
    list.replaceChildren(...visible.map(makeRow))
    if (!visible.length) {
      const empty = document.createElement('div')
      empty.className = 'mail-empty'
      empty.innerHTML = icon(q ? 'search' : starred ? 'favorite' : 'mail')
      empty.append(
        q
          ? '검색 결과가 없습니다.'
          : starred
            ? '중요 표시한 편지가 없습니다.'
            : '아직 보관된 편지가 없습니다.',
      )
      list.append(empty)
    }
  }
  async function refresh() {
    const version = ++revision
    try {
      const all = mail()
      const folders = {
        received: all.filter((row) => row.box === 'received'),
        sent: all.filter((row) => row.box === 'sent'),
        drafts: drafts().map((row) => ({ ...row, box: 'drafts' })),
      }
      active ??= Object.keys(boxes).find((name) => folders[name].length) || 'received'
      for (const tab of tabs) {
        const key = tab.dataset.box
        tab.setAttribute('aria-pressed', key === active)
        tab.querySelector('span').textContent = folders[key].length
      }
      get('.mail-hint').textContent = boxes[active][1]
      automatic.checked = historyEnabled()
      important.hidden = active === 'drafts'
      const result = await Promise.all(folders[active].map(describe))
      if (version !== revision || !el.open) return
      rows = result
      filter()
    } catch {
      list.textContent = '편지함을 읽을 수 없습니다.'
      failed()
    }
  }
  function showBox(box) {
    active = box
    search.value = ''
    important.setAttribute('aria-pressed', false)
    list.scrollTop = 0
    refresh()
  }
  for (const tab of tabs) tab.onclick = () => showBox(tab.dataset.box)
  get('.export-mail').onclick = () => {
    try {
      const backup = createBackup()
      if (!backup.mail.length && !backup.drafts.length) {
        note.textContent = '내보낼 편지가 없습니다.'
        return
      }
      ask(
        '편지함 내보내기',
        summary(backup) +
          '<br><br>편지함 전체를 JSON 파일로 저장합니다. 파일을 가진 사람은 일반 편지와 임시 편지를 읽을 수 있어요. 비밀 편지는 잠긴 상태로 저장되며 비밀번호는 포함되지 않습니다.',
        '파일 저장',
        () => download(backup),
      )
    } catch {
      note.textContent = '편지함을 읽을 수 없어 내보내지 못했습니다.'
    }
  }
  const picker = get('input[type=file]')
  const choose = get('.import-mail')
  choose.onclick = () => picker.click()
  picker.onchange = async () => {
    const [file] = picker.files
    picker.value = ''
    if (!file) return
    if (file.size > 16 * 1024 * 1024) {
      note.textContent = '16MB 이하의 백업 파일을 선택해 주세요.'
      return
    }
    choose.disabled = true
    note.textContent = '백업 파일을 확인하고 있습니다.'
    try {
      const backup = await readBackup(await file.text())
      if (!el.open) return
      note.textContent = '이 브라우저에만 보관됩니다.'
      ask(
        '편지함 불러오기',
        summary(backup) +
          '<br><br>이 브라우저에 새 편지만 추가합니다. 이미 보관한 편지와 중요 표시는 그대로 유지됩니다.',
        '추가하기',
        () => {
          try {
            const { count, box } = mergeBackup(backup)
            if (box) showBox(box)
            note.textContent = count
              ? `편지 ${count}통을 추가했습니다.`
              : '새로 추가할 편지가 없습니다.'
          } catch {
            failed()
          }
        },
      )
    } catch {
      note.textContent =
        '파일을 읽을 수 없습니다. Linkter 편지함에서 내보낸 JSON 파일을 선택해 주세요.'
    } finally {
      choose.disabled = false
    }
  }
  search.oninput = filter
  important.onclick = () => {
    important.setAttribute('aria-pressed', important.getAttribute('aria-pressed') !== 'true')
    filter()
  }
  automatic.onchange = () => {
    try {
      setHistoryEnabled(automatic.checked)
      note.textContent = automatic.checked
        ? '이 브라우저에만 보관됩니다.'
        : '이제 보낸 편지와 받은 편지를 저장하지 않습니다.'
    } catch {
      automatic.checked = !automatic.checked
      failed()
    }
  }
  const sync = (e) => {
    if (!e.key || e.key.startsWith('linkter:')) refresh()
  }
  window.addEventListener('storage', sync)
  el.addEventListener('close', () => window.removeEventListener('storage', sync))
  refresh()
}
