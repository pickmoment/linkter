import { validate } from '../catalog.js'
const key = 'linkter:drafts:1'
export { key as draftsKey }
export function drafts() {
  const entries = JSON.parse(localStorage.getItem(key) || '[]')
  return entries.map((entry) => ({ ...entry, letter: validate(entry.letter) }))
}
export function saveDraft(letter) {
  const entries = drafts()
  entries.unshift({ time: Date.now(), letter })
  localStorage.setItem(key, JSON.stringify(entries))
}
export function removeDraft({ time, letter }) {
  const entries = drafts()
  const index = entries.findIndex(
    (entry) => entry.time === time && JSON.stringify(entry.letter) === JSON.stringify(letter),
  )
  if (index === -1) return
  entries.splice(index, 1)
  localStorage.setItem(key, JSON.stringify(entries))
}
