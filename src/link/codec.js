import { validate } from '../catalog.js'
import { seal, unseal } from './lock.js'
import { pack, unpack } from './text.js'
import { encodeOptions, decodeOptions, needsExpansion, encodeExpanded } from './options.js'

// v1: VV L N FF EE (version, lock, names, font, effect), then PPP SSS CC
// (paper, stamp, compression). The second byte goes inside the encrypted payload.
const VERSION = 0x40
const MODERN = 0x80
const LOCK = 0x20
const NAMES = 0x10
// 00 selects the extended layout, 01 is v1 and 1x is v2.
const isExtended = (flags) => (flags & 0xc0) === 0
function encode64(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}
function parse(token) {
  if (token.length > 7200 || !/^[\w-]+$/.test(token)) throw Error('Invalid token')
  const binary = atob(token.replaceAll('-', '+').replaceAll('_', '/'))
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  if (
    bytes.length < 2 + Number(isExtended(bytes[0])) + (bytes[0] & LOCK ? 44 : 0) ||
    encode64(bytes) !== token
  )
    throw Error('Invalid link')
  return bytes
}
export const isLocked = (token) => Boolean(parse(token)[0] & LOCK)

export async function encodeLetter(letter, password = '') {
  const { to, from, message, paper, stamp, font, effect } = validate(letter)
  const names = to || from
  const { bytes, mode } = await pack(names ? [to, from, message].join('\0') : message)
  // v2 uses 11 bits across both bytes. Fixed radices keep all 1,980 styles in two bytes.
  const modern = paper >= 8
  const expanded = modern && needsExpansion(letter)
  const style = expanded
    ? ((paper - 8) << 5) | ((stamp & 15) << 1) | Number(!!letter.parts)
    : (((paper - 8) * 5 + stamp) * 11 + font) * 3 + effect
  let high = modern
    ? MODERN | ((style >> 4) & 0x40) | ((style >> 6) & 15)
    : VERSION | (font << 2) | effect
  const low = modern ? (style & 63) << 2 : (paper << 5) | (stamp << 2)
  const extra = expanded ? encodeExpanded(letter) : modern ? encodeOptions(letter, style >> 10) : []
  if (extra.length) high &= 15
  const header = Uint8Array.of(high | (password ? LOCK : 0) | (names ? NAMES : 0))
  const body = Uint8Array.of(low | mode, ...extra, ...bytes)
  const payload = password ? await seal(body, password, header) : body
  return encode64(Uint8Array.of(header[0], ...payload))
}
export async function decodeLetter(token, password = '') {
  const [flags, ...raw] = parse(token)
  let body = new Uint8Array(raw)
  if (flags & LOCK) body = await unseal(body, password, Uint8Array.of(flags))
  const extended = isExtended(flags)
  const headerStyle = ((flags & 15) << 6) | (body[0] >> 2)
  const { options, offset } = extended ? decodeOptions(body, headerStyle) : { offset: 1 }
  const data = await unpack(body.subarray(offset), body[0] & 3)
  const fields = flags & NAMES ? data.split('\0') : ['', '', data]
  if (fields.length !== 3) throw Error('Invalid names')
  const [to, from, message] = fields
  if (options?.paper !== undefined) return validate({ to, from, message, ...options })
  if (extended || flags & MODERN) {
    const top = extended ? body[1] & 1 : (flags >> 6) & 1
    const style = (top << 10) | headerStyle
    if (style >= 1980) throw Error('Invalid style')
    return validate({
      to,
      from,
      message,
      paper: 8 + Math.floor(style / 165),
      stamp: Math.floor(style / 33) % 5,
      font: Math.floor(style / 3) % 11,
      effect: style % 3,
      ...options,
    })
  }
  return validate({
    to,
    from,
    message,
    paper: body[0] >> 5,
    stamp: (body[0] >> 2) & 7,
    font: (flags >> 2) & 3,
    effect: flags & 3,
  })
}
