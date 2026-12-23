// IDs are serialized. Extend the format instead of reordering choices.
export const papers = {
  8: ['lake', '새벽 호수', 'ruled'],
  9: ['poppy', '양귀비 정원', 'plain'],
  10: ['coast', '여름 바다', 'ruled'],
  11: ['olive', '올리브 가지', 'plain'],
  12: ['dusk', '달빛 숲', 'ruled'],
  13: ['linen', '클래식 레터', 'border'],
  14: ['coast', '여행 엽서', 'postcard', 'POST CARD'],
  15: ['poppy', '감사 카드', 'thanks', 'Thank you'],
  16: ['olive', '초대장', 'invite', 'Invitation'],
  17: ['dusk', '생일 카드', 'birthday', 'Happy Birthday'],
  18: ['lake', '파노라마 엽서', 'panorama', ''],
  19: ['linen', '축하 카드', 'congrats', 'Congratulations'],
}
export const stamps = [
  ['lake', '산과 호수'],
  ['poppy', '양귀비'],
  ['coast', '돛단배'],
  ['dusk', '보름달'],
  ['none', '우표 없음'],
]
export const fonts = [
  ['nanum-myeongjo', '나눔명조', 1],
  ['gowun-batang', '고운바탕', 1.02],
  ['song-myung', '송명', 1.11],
  ['hahmlet', '함렛', 1],
  ['gowun-dodum', '고운돋움', 1.04],
  ['do-hyeon', '도현', 1.1],
  ['nanum-gothic-coding', '나눔고딕코딩', 1],
  ['nanum-pen-script', '나눔손글씨 펜', 1.46],
  ['nanum-brush-script', '나눔손글씨 붓', 1.48],
  ['hi-melody', '하이멜로디', 1.36],
  ['gamja-flower', '감자꽃', 1.28],
]
export const effects = [
  ['still', '없음'],
  ['petal', '꽃잎 날림'],
  ['snow', '흩날리는 눈'],
]
export const defaultMotion = Object.freeze({ open: 0, turn: 0, openSound: 0, turnSound: 0 })
export const openingNames = (paper) => [
  ...(isCard(paper)
    ? ['좌우로 뒤집기', '위아래로 뒤집기', '책처럼 열기']
    : ['위로 꺼내기', '비스듬히 꺼내기', '접은 편지 펼치기']),
  '서서히 나타나기',
  '즉시 보기',
]
export const turnNames = ['종이 넘기기', '옆으로 밀기', '위로 넘기기', '서서히 바꾸기', '즉시 전환']
export const soundNames = [
  '무음',
  '종이 사각임',
  '얇은 종이 스침',
  '접은 편지 펼침',
  '책장 넘김',
  '두꺼운 엽서',
]
// v3 part IDs are independent of the layout and of the gallery order.
export const prints = [
  ['lake', '호수'],
  ['poppy', '양귀비'],
  ['coast', '바다'],
  ['olive', '올리브'],
  ['dusk', '달빛'],
  ['linen', '미색 종이'],
]
export const frames = ['없음', '가는 선', '겹선', '점선']
export const rulings = ['무지', '줄지', '모눈']
export function defaultsFor(paper) {
  const [art, , layout] = papers[paper]
  return {
    print: prints.findIndex(([name]) => name === art),
    frame: ['border', 'invite', 'congrats'].includes(layout) ? 2 : 0,
    ruling: ['ruled', 'border'].includes(layout) ? 1 : 0,
  }
}
export function partsOf(letter) {
  return letter.parts ?? defaultsFor(letter.paper)
}
export function artOf(letter) {
  return prints[partsOf(letter).print][0]
}
export function changePart(letter, key, id) {
  const defaults = defaultsFor(letter.paper)
  const parts = { ...partsOf(letter), [key]: id }
  if (Object.keys(defaults).every((k) => parts[k] === defaults[k])) delete letter.parts
  else letter.parts = parts
}
export const limits = { to: 20, from: 20, message: 1000 }
export const isCard = (paper) => paper >= 14
export const blank = () => ({
  to: '',
  from: '',
  message: '',
  paper: 8,
  stamp: 0,
  font: 0,
  effect: 0,
})
export function validate(letter) {
  if (letter.motion !== undefined) {
    if (letter.paper < 8 || !letter.motion) throw Error('Invalid motion')
    for (const [key, max] of Object.entries({ open: 5, turn: 5, openSound: 6, turnSound: 6 })) {
      const id = letter.motion[key]
      if (!Number.isInteger(id) || id < 0 || id >= max) throw Error('Unknown motion option')
    }
  }
  if (letter.parts !== undefined) {
    if (letter.paper < 8 || !letter.parts) throw Error('Invalid design')
    for (const [key, max] of Object.entries({ print: 6, frame: 4, ruling: 3 })) {
      const id = letter.parts[key]
      if (!Number.isInteger(id) || id < 0 || id >= max) throw Error('Unknown design part')
    }
  }
  const counts = letter.paper < 8 ? [8, 8, 4, 4] : [20, 5, 11, 3]
  for (const [i, name] of ['paper', 'stamp', 'font', 'effect'].entries()) {
    const id = letter[name]
    if (!Number.isInteger(id) || id < 0 || id >= counts[i]) throw Error('Unknown option')
  }
  for (const [key, max] of Object.entries(limits)) {
    const value = letter[key]
    if (
      typeof value !== 'string' ||
      value.length > max ||
      value.includes('\0') ||
      !value.isWellFormed()
    )
      throw Error('Invalid text')
  }
  return letter
}
