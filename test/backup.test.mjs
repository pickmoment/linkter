import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../src/catalog.js'
import { createBackup, readBackup, mergeBackup } from '../src/editor/backup.js'
import { drafts, draftsKey, removeDraft } from '../src/editor/drafts.js'
import { mail, mailKey, remember, historyEnabled, setHistoryEnabled } from '../src/mail.js'
import { encodeLetter, isLocked } from '../src/link/codec.js'

beforeEach(() => {
  const data = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    },
  })
})

const entry = { box: 'sent', time: 123, token: 'gADGxw', starred: true }
const draft = { time: 123, letter: { ...blank(), message: '초안' } }

test('restores new card, stamp, effect and custom print from mail and drafts', async () => {
  const letter = {
    ...blank(),
    paper: 30,
    stamp: 16,
    effect: 5,
    parts: { print: 9, frame: 1, ruling: 2 },
    message: '겨울',
  }
  const token = await encodeLetter(letter)
  const file = { ...createBackup(), mail: [{ ...entry, token }], drafts: [{ ...draft, letter }] }
  mergeBackup(await readBackup(JSON.stringify(file)))
  assert.deepEqual(createBackup(), file)
})

test('import preserves local classification, stars and preferences, including on repeat', async () => {
  const token = await encodeLetter({ ...blank(), message: '잠긴 글' }, '비밀번호')
  const locked = { ...entry, token, box: 'received' }
  const backup = { ...createBackup(), mail: [entry, locked, locked], drafts: [draft, draft] }
  const incoming = await readBackup(JSON.stringify(backup))
  const existing = { ...entry, starred: false, time: 100 }
  localStorage.setItem(mailKey, JSON.stringify([existing]))
  remember('received', entry.token)
  assert.deepEqual(mail(), [existing])
  setHistoryEnabled(false)
  incoming.mail[0].box = 'received'
  assert.equal(mergeBackup(incoming).count, 2)
  assert.equal(mergeBackup(incoming).count, 0)
  assert.deepEqual(mail(), [locked, existing])
  assert.deepEqual(drafts(), [draft])
  assert.equal(historyEnabled(), false)
  const exported = createBackup()
  assert.ok(isLocked(exported.mail[0].token))
  assert.doesNotMatch(JSON.stringify(exported), /잠긴 글|비밀번호/)
})

test('different drafts saved at the same time can be removed individually', async () => {
  const second = { time: draft.time, letter: { ...blank(), message: '다른 글' } }
  const file = { ...createBackup(), drafts: [draft, second] }
  mergeBackup(await readBackup(JSON.stringify(file)))
  removeDraft(drafts()[0])
  assert.deepEqual(drafts(), [second])
})

test('rejects invalid backup data before writing anything', async () => {
  const file = { ...createBackup(), mail: [entry], drafts: [draft] }
  for (const change of [
    { version: 99 },
    { mail: [entry, { ...entry, token: 'bad token' }] },
    { mail: [{ ...entry, token: 'kAA' }] },
    { mail: [{ ...entry, time: -1 }] },
    { drafts: [{ ...draft, letter: { ...blank(), font: 123 } }] },
  ]) {
    await assert.rejects(readBackup(JSON.stringify({ ...file, ...change })))
  }
  assert.deepEqual(mail(), [])
  assert.deepEqual(drafts(), [])
})

test('a storage limit on drafts rolls back the mail write', () => {
  const before = JSON.stringify([{ ...entry, token: 'QADGxw' }])
  localStorage.setItem(mailKey, before)
  const set = localStorage.setItem
  localStorage.setItem = (key, value) => {
    if (key === draftsKey) throw Error('Quota')
    set(key, value)
  }
  assert.throws(() => mergeBackup({ mail: [entry], drafts: [draft] }), /Quota/)
  assert.equal(localStorage.getItem(mailKey), before)
  assert.deepEqual(drafts(), [])
})
