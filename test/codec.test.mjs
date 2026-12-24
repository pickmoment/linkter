import test from 'node:test'
import assert from 'node:assert/strict'
import {
  blank,
  changePart,
  defaultMotion,
  effects,
  isCard,
  prints,
  stamps,
  defaultsFor,
} from '../src/catalog.js'
import { encodeLetter, decodeLetter, isLocked } from '../src/link/codec.js'
import { compact, expand } from '../src/link/text.js'

test('v1 compatibility fixtures', async () => {
  assert.deepEqual(await decodeLetter('QADGxw'), { ...blank(), paper: 0, message: '안녕' })
  assert.deepEqual(await decodeLetter('QACxySDIkY0hIJucnSCPkIggkeDoILWUIP_wn5KM'), {
    ...blank(),
    paper: 0,
    message: '생일 축하해! 오늘도 행복한 하루 보내 💌',
  })
})

test('v2 URLs stay stable and the reset button restores the original token', async () => {
  const letter = { ...blank(), message: '안녕' }
  assert.equal(await encodeLetter(letter), 'gADGxw')
  changePart(letter, 'print', 2)
  assert.ok(letter.parts)
  changePart(letter, 'print', 0)
  assert.equal(await encodeLetter(letter), 'gADGxw')
})

test('v3 art, frame and ruling add at most two URL characters', async () => {
  for (const message of ['x', '안녕', 'xyz', '봄날의 편지 🌿\n'.repeat(40)]) {
    for (const paper of [8, 19]) {
      const letter = { ...blank(), message, paper, stamp: 4, effect: 2, font: 10 }
      const base = await encodeLetter(letter)
      for (let print = 0; print < 6; print++)
        for (let frame = 0; frame < 4; frame++)
          for (let ruling = 0; ruling < 3; ruling++) {
            const custom = { ...letter, parts: { print, frame, ruling } }
            const token = await encodeLetter(custom)
            assert.ok([1, 2].includes(token.length - base.length))
            assert.deepEqual(await decodeLetter(token), custom)
          }
    }
  }
  const letter = {
    ...blank(),
    message: '비밀 카드',
    to: '친구',
    paper: 18,
    parts: { print: 2, frame: 1, ruling: 0 },
  }
  const pw = '비밀글'
  const token = await encodeLetter(letter, pw)
  assert.deepEqual(await decodeLetter(token, pw), letter)
  const original = await encodeLetter({ ...letter, parts: undefined }, pw)
  assert.ok([1, 2].includes(token.length - original.length))
  await assert.rejects(
    encodeLetter({ ...letter, parts: { print: prints.length, frame: 1, ruling: 0 } }),
  )
})
test('expanded stationery works with old choices, custom prints, sounds and locked cards', async () => {
  const base = { ...blank(), message: '안녕' }
  for (let paper = 20; paper <= 31; paper++) {
    assert.equal(isCard(paper), paper >= 26)
    assert.equal(defaultsFor(paper).print, 6 + ((paper - 20) % 6))
  }
  const seen = new Set()
  for (const paper of [8, 19, ...Array.from({ length: 12 }, (_, i) => 20 + i)]) {
    for (let stamp = 0; stamp < stamps.length; stamp++) {
      for (let effect = 0; effect < effects.length; effect++) {
        const letter = { ...base, paper, stamp, effect, font: 10 }
        const token = await encodeLetter(letter)
        assert.ok(!seen.has(token))
        seen.add(token)
        assert.deepEqual(await decodeLetter(token), letter)
      }
    }
  }
  const motion = { open: 4, turn: 4, openSound: 5, turnSound: 5 }
  for (const paper of [8, 14, 20, 31]) {
    for (let print = 0; print < prints.length; print++) {
      const letter = { ...base, paper, parts: { print, frame: 3, ruling: 2 }, motion }
      assert.deepEqual(await decodeLetter(await encodeLetter(letter)), letter)
    }
  }
  const letter = {
    ...base,
    paper: 31,
    stamp: 29,
    effect: 8,
    font: 10,
    motion,
    to: '친구',
    from: '봄',
  }
  changePart(letter, 'print', 10)
  const token = await encodeLetter(letter, '겨울')
  assert.ok(isLocked(token))
  assert.deepEqual(await decodeLetter(token, '겨울'), letter)
})

test('new art stamps keep the same link length as the first collection', async () => {
  const base = { ...blank(), message: '까치가 전하는 편지', stamp: 12 }
  for (const letter of [
    base,
    {
      ...base,
      paper: 31,
      parts: { print: 4, frame: 1, ruling: 2 },
      motion: { ...defaultMotion, open: 3 },
    },
  ]) {
    const reference = await encodeLetter(letter)
    for (let stamp = 18; stamp < stamps.length; stamp++) {
      const token = await encodeLetter({ ...letter, stamp })
      assert.equal(token.length, reference.length)
      assert.deepEqual(await decodeLetter(token), { ...letter, stamp })
    }
  }
})

test('rejects reserved old styles, malformed and incomplete expanded options', async () => {
  for (const header of [
    [0xcf, 252],
    [15, 252, 1],
    [0, 0, 254],
    [0, 4, 254, 0],
    [0, 0, 255, 0, 1],
    [0, 0, 255, 0, 25, 0],
    [0, 0, 255, 0, 0, 36],
    [0, 0, 254, 0xff],
    [0, 4, 254, 0, 144],
    [15, 0, 254, 0],
    [0, 112, 252, 0],
  ]) {
    await assert.rejects(decodeLetter(Buffer.from(header).toString('base64url')))
  }
})
test('all 900 presentation combinations round-trip with and without custom stationery', async () => {
  const parts = { print: 4, frame: 1, ruling: 2 }
  const base = { ...blank(), message: '안녕' }
  assert.equal(await encodeLetter({ ...base, parts }), 'AABqxsc')
  assert.deepEqual(await decodeLetter('AABqxsc'), { ...base, parts })
  for (const letter of [
    base,
    { ...base, parts, paper: 19, stamp: 4, font: 10, effect: 2, to: '봄' },
  ]) {
    const normal = await encodeLetter(letter)
    const seen = new Set()
    for (let i = 0; i < 900; i++) {
      const motion = {
        open: i % 5,
        turn: Math.floor(i / 5) % 5,
        openSound: Math.floor(i / 25) % 6,
        turnSound: Math.floor(i / 150),
      }
      const token = await encodeLetter({ ...letter, motion })
      seen.add(token)
      if (i === 0) assert.equal(token, normal)
      else assert.ok(token.length - normal.length <= (i < 25 ? 2 : 3))
      assert.deepEqual(await decodeLetter(token), i ? { ...letter, motion } : letter)
    }
    assert.equal(seen.size, 900)
  }
})

test('presentation settings survive encryption and validate reserved IDs and truncated headers', async () => {
  const base = { ...blank(), paper: 18, from: '하늘', message: '바다가 보고 싶어.\n'.repeat(12) }
  const letter = {
    ...base,
    parts: { print: 5, frame: 3, ruling: 2 },
    motion: { open: 4, turn: 4, openSound: 5, turnSound: 5 },
  }
  const token = await encodeLetter(letter, 'abc')
  assert.equal(token.length, (await encodeLetter(base, 'abc')).length + 4)
  assert.deepEqual(await decodeLetter(token, 'abc'), letter)
  for (const extension of [
    [242],
    [192],
    [192, 0],
    [192, 108],
    [192, 129],
    [192, 164],
    [192, 129, 72],
  ]) {
    await assert.rejects(decodeLetter(Buffer.from([0, 0, ...extension]).toString('base64url')))
  }
  for (const bad of [{ open: -1 }, { turn: 5 }, { openSound: 6 }, { turnSound: 0.1 }]) {
    await assert.rejects(encodeLetter({ ...base, motion: { ...defaultMotion, ...bad } }))
  }
})
test('1,980 stationery styles have fixed cost and distinct IDs', async () => {
  const seen = new Set()
  for (let paper = 8; paper < 20; paper++)
    for (let stamp = 0; stamp < 5; stamp++)
      for (let font = 0; font < 11; font++)
        for (let effect = 0; effect < 3; effect++) {
          const letter = { ...blank(), paper, stamp, font, effect, message: '안녕' }
          const token = await encodeLetter(letter)
          assert.equal(token.length, 6)
          assert.deepEqual(await decodeLetter(token), letter)
          seen.add(token)
        }
  assert.equal(seen.size, 1980)
})

test('all combinations of design flags have identical length', async () => {
  const message = '안녕'
  for (let index = 0; index < 1024; index++) {
    const letter = {
      message,
      to: '',
      from: '',
      paper: index & 7,
      stamp: (index >> 3) & 7,
      font: (index >> 6) & 3,
      effect: (index >> 8) & 3,
    }
    const token = await encodeLetter(letter)
    assert.equal(token.length, 6)
    assert.deepEqual(await decodeLetter(token), letter)
  }
})

test('all Hangul syllables, combining marks, BOM, emoji and punctuation', () => {
  const text =
    '\ufeff#&=%\n❤👩‍🚀🍁abc한語\0' +
    Array.from({ length: 11172 }, (_, i) => String.fromCharCode(0xac00 + i)).join('')
  assert.equal(expand(compact(text)), text)
})

test('compression, empty names, newlines and non-ASCII URLs', async () => {
  for (const message of [
    'A',
    '가'.repeat(1000),
    '❤️'.repeat(500),
    '한글\n\n<script>Hi!</script>\n',
    '🎔\nこんにちは🎵',
    '\ufeff' + 'ฉันชอบ'.repeat(100),
  ]) {
    const letter = { ...blank(), message, to: '', from: '보낸 이 🎀' }
    const encoded = await encodeLetter(letter)
    assert.match(encoded, /^[\w-]+$/)
    assert.equal(isLocked(encoded), false)
    assert.deepEqual(await decodeLetter(encoded), letter)
  }
})

test('password sealed letter is randomized and authenticated', async () => {
  const letter = {
    ...blank(),
    message: '잘 지내지?'.repeat(30),
    to: '나',
    from: '너',
    paper: 7,
    effect: 2,
  }
  const password = '🗝️비밀번호123'
  const token = await encodeLetter(letter, password)
  assert.ok(isLocked(token))
  assert.notEqual(token, await encodeLetter(letter, password))
  assert.deepEqual(await decodeLetter(token, password), letter)
  await assert.rejects(decodeLetter(token, '틀린 비밀번호'))
  await assert.rejects(
    decodeLetter(token.slice(0, 45) + (token[45] === 'X' ? 'Y' : 'X') + token.slice(46), password),
  )
})

test('reject malformed URLs and out of bounds fields', async () => {
  for (const bad of ['', '?', 'A', 'QADGxw===', 'ZZZ', 'QAB', '_', 'Q'.repeat(7300)]) {
    await assert.rejects(decodeLetter(bad))
  }
  await assert.rejects(encodeLetter({ ...blank(), message: 'x'.repeat(1001) }))
  await assert.rejects(encodeLetter({ ...blank(), from: 'x\0y' }))
  await assert.rejects(encodeLetter({ ...blank(), effect: effects.length }))
  await assert.rejects(encodeLetter({ ...blank(), stamp: stamps.length }))
  await assert.rejects(encodeLetter({ ...blank(), paper: 32 }))
})
