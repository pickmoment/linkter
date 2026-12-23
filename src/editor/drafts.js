import { validate } from '../catalog.js'
const key = 'linkter:drafts:1'
export function drafts() {
  const entries = JSON.parse(localStorage.getItem(key) || '[]')
  return entries.map((entry) => ({ ...entry, letter: validate(entry.letter) }))
}
export function saveDraft(letter) {
  const entries = drafts()
  entries.unshift({ time: Date.now(), letter })
  localStorage.setItem(key, JSON.stringify(entries))
}
export function removeDraft(time) {
  localStorage.setItem(key, JSON.stringify(drafts().filter((entry) => entry.time !== time)))
}
