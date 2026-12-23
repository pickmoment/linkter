// History stores the existing URL fragment, never a decoded message or password.
const key = 'linkter:mail:1'
export { key as mailKey }
const preference = 'linkter:mail:disabled'
export const historyEnabled = () => localStorage.getItem(preference) !== '1'
export function setHistoryEnabled(enabled) {
  if (enabled) localStorage.removeItem(preference)
  else localStorage.setItem(preference, '1')
}
export function mail() {
  const rows = JSON.parse(localStorage.getItem(key) || '[]')
  if (!Array.isArray(rows)) throw Error('Invalid mailbox')
  return rows
}
function store(rows) {
  localStorage.setItem(key, JSON.stringify(rows))
}
export function remember(box, token) {
  try {
    if (!historyEnabled()) return 'disabled'
    const entries = mail()
    const existing = entries.find((row) => row.token === token)
    // Revisiting a sent link is not an incoming message. Keep the first receipt date.
    if (existing && (box === 'received' || existing.box === box)) return 'saved'
    const item = { box, token, time: Date.now(), starred: existing?.starred || false }
    store([item, ...entries.filter((row) => row.token !== token)])
    return 'saved'
  } catch {
    // Quota limits and private browsing must not prevent opening or sharing.
    return 'failed'
  }
}
export function removeMail(token) {
  store(mail().filter((row) => row.token !== token))
}
export function starMail(token, starred) {
  store(mail().map((row) => (row.token === token ? { ...row, starred } : row)))
}
export function letterURL(token) {
  const url = new URL(location.origin)
  url.pathname = location.pathname.replace(/\/index\.html$/, '/')
  url.hash = token
  return url.href
}
