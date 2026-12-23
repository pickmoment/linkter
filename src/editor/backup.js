import { validate } from '../catalog.js'
import { decodeLetter, isLocked } from '../link/codec.js'
import { mail, mailKey } from '../mail.js'
import { drafts, draftsKey } from './drafts.js'

const format = 'linkter-mailbox'
const version = 1

function checkTime(time) {
  if (!Number.isSafeInteger(time) || time < 0 || time > 8640000000000000)
    throw Error('Invalid date')
}

function mailRow({ box, token, time, starred }) {
  checkTime(time)
  if (
    !['received', 'sent'].includes(box) ||
    typeof token !== 'string' ||
    typeof starred !== 'boolean'
  )
    throw Error('Invalid mail')
  return { box, token, time, starred }
}

// Keep only editable fields, in a stable order for matching drafts across devices.
function draftRow({ time, letter }) {
  checkTime(time)
  const { to, from, message, paper, stamp, font, effect, parts, motion } = validate(letter)
  const data = { to, from, message, paper, stamp, font, effect }
  if (parts) {
    const { print, frame, ruling } = parts
    data.parts = { print, frame, ruling }
  }
  if (motion) {
    const { open, turn, openSound, turnSound } = motion
    data.motion = { open, turn, openSound, turnSound }
  }
  return { time, letter: data }
}

export function createBackup() {
  return { format, version, mail: mail().map(mailRow), drafts: drafts().map(draftRow) }
}

export async function readBackup(text) {
  const data = JSON.parse(text)
  if (
    data.format !== format ||
    data.version !== version ||
    !Array.isArray(data.mail) ||
    !Array.isArray(data.drafts)
  )
    throw Error('Invalid backup')
  const entries = data.mail.map(mailRow)
  const saved = data.drafts.map(draftRow)
  for (const { token } of entries) {
    // Locked links can only be checked for valid framing without their password.
    if (!isLocked(token)) await decodeLetter(token)
  }
  return { mail: entries, drafts: saved }
}

function additions(current, incoming, id) {
  const seen = new Set(current.map(id))
  return incoming.filter((row) => {
    const key = id(row)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function mergeBackup(backup) {
  // Read again after confirmation so changes in other tabs are preserved.
  const entries = mail()
  const saved = drafts()
  const newMail = additions(entries, backup.mail, (row) => row.token)
  const newDrafts = additions(saved, backup.drafts, (row) => JSON.stringify(draftRow(row)))
  const newest = (a, b) => b.time - a.time
  const previous = localStorage.getItem(mailKey)
  if (newMail.length)
    localStorage.setItem(mailKey, JSON.stringify(entries.concat(newMail).sort(newest)))
  try {
    if (newDrafts.length)
      localStorage.setItem(draftsKey, JSON.stringify(saved.concat(newDrafts).sort(newest)))
  } catch (error) {
    // A quota error on the second key must not leave a partial import.
    if (newMail.length) {
      if (previous === null) localStorage.removeItem(mailKey)
      else localStorage.setItem(mailKey, previous)
    }
    throw error
  }
  return {
    count: newMail.length + newDrafts.length,
    box: newMail[0]?.box ?? (newDrafts.length ? 'drafts' : null),
  }
}
