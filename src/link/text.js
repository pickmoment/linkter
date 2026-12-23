// Fixed v1 alphabet. Common Korean syllables and ASCII take one byte each.
// Remaining characters use two bytes for Hangul or an escaped UTF-8 sequence.
const alphabet =
  '이그는가을에나의한로너사랑해요행복하자지내게주고마워서오늘도우리를다음좋은날만들어있었거야정말많아생각같싶보잘되라면더무언제까항상함께때와네안녕축일기분희친구수길바래미'
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
const hangul = 128 + alphabet.length
export function compact(text) {
  const result = []
  for (const char of text) {
    const n = char.codePointAt(0)
    if (n < 128) result.push(n)
    else if (alphabet.includes(char)) result.push(128 + alphabet.indexOf(char))
    else if (n >= 0xac00 && n < 0xac00 + (255 - hangul) * 256) {
      result.push(hangul + ((n - 0xac00) >> 8), n & 255)
    } else result.push(255, ...encoder.encode(char))
  }
  return new Uint8Array(result)
}
export function expand(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i++) {
    const n = bytes[i]
    if (n < 128) text += String.fromCharCode(n)
    else if (n < hangul) text += alphabet[n - 128]
    else if (n < 255) {
      if (++i >= bytes.length) throw Error('Truncated syllable')
      text += String.fromCharCode(0xac00 + (n - hangul) * 256 + bytes[i])
    } else {
      const size = bytes[i + 1] >= 240 ? 4 : bytes[i + 1] >= 224 ? 3 : 2
      text += decoder.decode(bytes.subarray(i + 1, i + 1 + size))
      i += size
    }
  }
  return text
}
async function transform(bytes, compress) {
  const Stream = compress ? CompressionStream : DecompressionStream
  const stream = new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'))
  const result = []
  const reader = stream.getReader()
  while (true) {
    const { value: chunk, done } = await reader.read()
    if (done) break
    if (result.length + chunk.length > 5000) {
      await reader.cancel()
      throw Error('Letter too large')
    }
    result.push(...chunk)
  }
  return new Uint8Array(result)
}
export async function pack(text) {
  const choices = [compact(text), encoder.encode(text)]
  if (typeof CompressionStream !== 'undefined' && choices[0].length > 4) {
    try {
      choices.push(...(await Promise.all(choices.map((bytes) => transform(bytes, true)))))
    } catch {
      /* Raw DEFLATE isn't supported by all browsers. */
    }
  }
  const bytes = choices.reduce((a, b) => (a.length <= b.length ? a : b))
  return { bytes, mode: choices.indexOf(bytes) }
}
export async function unpack(bytes, mode) {
  if (mode & 2) bytes = await transform(bytes, false)
  return mode & 1 ? decoder.decode(bytes) : expand(bytes)
}
