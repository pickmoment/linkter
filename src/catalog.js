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
  20: ['blossom', '벚꽃 산책', 'ruled'],
  21: ['meadow', '무지개 들판', 'ruled'],
  22: ['tea', '고양이의 오후', 'cozy'],
  23: ['autumn', '가을 달맞이', 'ruled'],
  24: ['winter', '눈 내린 마을', 'ruled'],
  25: ['dawn', '첫 해돋이', 'ruled'],
  26: ['blossom', '사랑 카드', 'love', '사랑해'],
  27: ['meadow', '응원 카드', 'cheer', '늘 응원해!'],
  28: ['tea', '위로 카드', 'comfort', '오늘도 수고했어'],
  29: ['autumn', '추석 카드', 'harvest', '풍성한 한가위'],
  30: ['winter', '크리스마스 카드', 'christmas', 'Merry Christmas'],
  31: ['dawn', '새해 카드', 'newyear', 'Happy New Year'],
}
export const stamps = [
  ['lake', '산과 호수'],
  ['poppy', '양귀비'],
  ['coast', '돛단배'],
  ['dusk', '보름달'],
  ['none', '우표 없음'],
  ['heart', '하트 편지'],
  ['clover', '네잎클로버'],
  ['cat', '낮잠 고양이'],
  ['cake', '생일 케이크'],
  ['maple', '단풍잎'],
  ['tree', '크리스마스 트리'],
  ['crane', '두루미'],
  ['starry', '별이 배달되는 밤', '고흐', '별이 빛나는 밤', '세계 명화 1'],
  ['scream', '보내고 보니 오타', '뭉크', '절규', '세계 명화 1'],
  ['lisa', '미소의 비밀', '다빈치', '모나리자', '세계 명화 1'],
  ['pearl', '하트 귀걸이', '페르메이르', '진주 귀걸이를 한 소녀', '세계 명화 1'],
  ['wave', '오리의 대항해', '호쿠사이', '가나가와 해변의 높은 파도 아래', '세계 명화 1'],
  ['sunflowers', '눈부신 해바라기', '고흐', '해바라기', '세계 명화 1'],
  ['kiss', '배송 완료', '클림트', '키스', '세계 명화 2'],
  ['lilies', '수련 사이 빼꼼', '모네', '수련', '세계 명화 2'],
  ['gleaners', '하트 수거 중', '밀레', '이삭 줍는 여인들', '세계 명화 2'],
  ['shell', '설렘의 탄생', '보티첼리', '비너스의 탄생', '세계 명화 2'],
  ['reply', '답장이 없다', '뭉크', '절규', '세계 명화 2'],
  ['vincent', '오늘도 네 생각', '고흐', '밀짚모자를 쓴 자화상', '세계 명화 2'],
  ['moonlit', '몰래 전하는 마음', '신윤복', '월하정인', '한국 명화'],
  ['wrestlers', '먼저 연락해', '김홍도', '씨름', '한국 명화'],
  ['school', '맞춤법 틀렸다', '김홍도', '서당', '한국 명화'],
  ['tiger', '특급 배달', '민화', '까치호랑이', '한국 명화'],
  ['butterfly', '나비 우체부', '신사임당', '초충도', '한국 명화'],
  ['inwang', '비가 와도 배달', '정선', '인왕제색도', '한국 명화'],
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
  ['hearts', '떠오르는 하트'],
  ['confetti', '축하 색종이'],
  ['stars', '반짝이는 별'],
  ['leaves', '가을 낙엽'],
  ['rain', '가랑비'],
  ['bubbles', '비눗방울'],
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
  ['blossom', '벚꽃'],
  ['meadow', '무지개'],
  ['tea', '고양이와 차'],
  ['autumn', '가을 보름달'],
  ['winter', '겨울 마을'],
  ['dawn', '일출'],
]
export const frames = ['없음', '가는 선', '겹선', '점선']
export const rulings = ['무지', '줄지', '모눈']
export function defaultsFor(paper) {
  const [art, , layout] = papers[paper]
  return {
    print: prints.findIndex(([name]) => name === art),
    frame: ['border', 'invite', 'congrats', 'newyear'].includes(layout) ? 2 : 0,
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
// Only cards have a cover title, including the empty panorama title.
export const isCard = (paper) => papers[paper]?.[3] !== undefined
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
    for (const [key, max] of Object.entries({
      print: prints.length,
      frame: frames.length,
      ruling: rulings.length,
    })) {
      const id = letter.parts[key]
      if (!Number.isInteger(id) || id < 0 || id >= max) throw Error('Unknown design part')
    }
  }
  const counts =
    letter.paper < 8
      ? [8, 8, 4, 4]
      : [8 + Object.keys(papers).length, stamps.length, fonts.length, effects.length]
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
