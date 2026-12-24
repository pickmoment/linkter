import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { blank } from '../src/catalog.js'
import { encodeLetter, decodeLetter } from '../src/link/codec.js'

await mkdir('.check', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4180 } })
let browser
try {
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch({ channel: 'chrome' })
  const sizes = [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]
  const errors = []
  for (const viewport of sizes) {
    const touch = viewport.width === 390
    const page = await browser.newPage({ viewport, hasTouch: touch })
    // Keep subsequent test runs from overwriting the user's system clipboard.
    await page.addInitScript(() => {
      window.sounds = []
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        const data = this.buffer.getChannelData(0)
        const peak = data.reduce((n, x) => Math.max(n, Math.abs(x)), 0)
        window.sounds.push({ duration: this.buffer.duration, peak })
        return start.apply(this, args)
      }
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copiedLink = text
          },
        },
      })
    })
    const checkPage = (p) => {
      p.setDefaultTimeout(5000)
      p.on('pageerror', (e) => errors.push(String(e)))
    }
    checkPage(page)
    const screenshot = async (p, tag) => {
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(600)
      await p.screenshot({ path: '.check/' + tag + viewport.width + '.png', fullPage: true })
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'horizontal overflow: ' + tag,
      )
    }
    await page.goto(url + 'index.html?preview=yes')
    const click = (name) => page.getByRole('button', { name, exact: true }).click()
    await page.locator('textarea').waitFor()
    assert.equal(await page.locator('.nav hgroup p').innerText(), '링크로 보내는 편지')
    await screenshot(page, 'editor')
    assert.equal(await page.locator('.samples button').count(), 12)
    assert.equal(await page.locator('.stamp-row button').count(), 12)
    // A missing asset may return the SPA's HTML with status 200. Check the
    // actual CSS URL in the browser and make sure its contents are an image.
    const decodedStamps = (locator) =>
      locator.evaluateAll(async (nodes) =>
        Promise.all(
          nodes.map(async (node) => {
            const css = getComputedStyle(node, '::before').backgroundImage
            const image = new Image()
            image.src = css.match(/^url\("(.+)"\)$/)[1]
            try {
              await image.decode()
            } catch {
              throw Error('Cannot load stamp: ' + image.src)
            }
            return image.src
          }),
        ),
      )
    const stampArt = await decodedStamps(page.locator('.stamp-row .print-stamp'))
    assert.equal(new Set(stampArt).size, 11)
    assert.ok(stampArt.every((url) => url.includes('stamp-')))
    assert.deepEqual(
      await page.locator('.stamp-row .print-stamp').allTextContents(),
      Array(11).fill('POST'),
    )
    await click('명화 컬렉션')
    const masterpieces = page.locator('.art-stamps .print-stamp')
    const allArt = [...stampArt]
    for (const [group, label, art, tag] of [
      ['한국 명화', '특급 배달', 'tiger', 'korean-art'],
      ['세계 명화 2', '수련 사이 빼꼼', 'lilies', 'world-art'],
      ['세계 명화 1', '오리의 대항해', 'wave', 'masterpieces'],
    ]) {
      await click(group)
      assert.equal(await masterpieces.count(), 6)
      assert.deepEqual(await masterpieces.allTextContents(), Array(6).fill(''))
      const galleryArt = await decodedStamps(masterpieces)
      assert.ok(galleryArt.every((url) => url.includes('stamp-')))
      allArt.push(...galleryArt)
      await screenshot(page, tag)
      await click(label)
      await page.locator('.page .print-stamp.art-' + art).waitFor()
      await click('명화 컬렉션')
      assert.equal(
        await page.locator('.collection-groups [aria-pressed=true]').textContent(),
        group,
      )
      assert.equal(
        await page.locator('.art-stamps [aria-pressed=true]').getAttribute('aria-label'),
        label,
      )
    }
    assert.equal(new Set(allArt).size, 29)
    await click('닫기')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await click('미리보기')
    await click('봉투 열기')
    await page.locator('.preview .print-stamp.art-wave').waitFor()
    await click('편집으로 돌아가기')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await click('우표 없음')
    assert.equal(await page.locator('.page .print-stamp').count(), 0)
    await click('고양이의 오후')
    await click('낮잠 고양이')
    for (const [index, effect] of [
      'hearts',
      'confetti',
      'stars',
      'leaves',
      'rain',
      'bubbles',
    ].entries()) {
      await page.locator('#effect').selectOption(String(index + 3))
      const particle = page.locator('.fall.' + effect + ' i').first()
      assert.ok(await particle.evaluate((el) => el.getAnimations().length > 0))
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await page.locator('.fall').isHidden())
    await click('미리보기')
    await click('봉투 열기')
    await page.locator('.preview .page.art-tea .print-stamp.art-cat').waitFor()
    assert.equal(await page.locator('.preview .print-stamp').textContent(), 'POST')
    await click('편집으로 돌아가기')
    await click('카드')
    assert.equal(await page.locator('.samples button').count(), 12)
    const thumbnails = await page
      .locator('.samples .mini')
      .evaluateAll((items) => items.map((item) => getComputedStyle(item).backgroundImage))
    assert.ok(thumbnails.every((image) => image.includes('card-')))
    assert.equal(new Set(thumbnails).size, 12)
    await click('추석 카드')
    await click('단풍잎')
    await page.locator('#effect').selectOption('6')
    await screenshot(page, 'autumn')
    await click('미리보기')
    assert.equal(await page.locator('.preview .card-face').textContent(), '풍성한 한가위')
    const faceImage = () =>
      page.locator('.preview .card-face').evaluate((face) => getComputedStyle(face).backgroundImage)
    assert.equal(
      await faceImage(),
      await page.locator('.mini.harvest').evaluate((el) => getComputedStyle(el).backgroundImage),
    )
    await click('카드 뒤집기')
    await page.locator('.preview .card.art-autumn .fall.leaves').waitFor({ state: 'attached' })
    await click('편집으로 돌아가기')
    await click('세부 꾸미기')
    await click('겨울 마을')
    await page.locator('.page.art-winter .print-stamp.art-maple').waitFor()
    await click('미리보기')
    assert.match(await faceImage(), /winter-/)
    assert.doesNotMatch(await faceImage(), /card-harvest/)
    await click('편집으로 돌아가기')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await click('새 편지')
    await page.getByLabel('받는 사람').fill('소중한 나의 친구')
    await page.getByLabel('보내는 사람').fill('하늘이')
    const message =
      '생일 축하해! 오늘도 행복한 하루 보내 💌\n\n우리 함께한 모든 순간이 소중해.\n오래오래 건강하자!'
    await page.locator('textarea').fill(message)
    await click('세부 꾸미기')
    await click('달빛')
    await click('겹선')
    await click('모눈')
    await page.locator('.page.art-dusk[data-frame="2"][data-ruling="2"]').waitFor()
    await screenshot(page, 'parts')
    await click('기본값 복원')
    await click('편지지')
    const settings = () => click('개봉 · 넘김 · 소리')
    const choose = (key, value) =>
      page.locator('.presentation select[name="' + key + '"]').selectOption(String(value))
    const motion = { open: 2, turn: 1, openSound: 3, turnSound: 1 }
    await settings()
    for (const field of ['openSound', 'turnSound']) {
      assert.deepEqual(
        await page.locator('select[name="' + field + '"] option').allTextContents(),
        ['무음', '종이 사각임', '얇은 종이 스침', '접은 편지 펼침', '책장 넘김', '두꺼운 엽서'],
      )
    }
    for (const [key, value] of Object.entries(motion)) await choose(key, value)
    await screenshot(page, 'motion')
    for (const value of [1, 2, 3, 4, 5]) {
      await choose('turnSound', value)
      await click('장 넘김 소리 미리듣기')
    }
    const sounds = await page.evaluate(() => window.sounds)
    assert.equal(sounds.length, 5)
    assert.equal(new Set(sounds.map((sound) => sound.duration)).size, 5)
    assert.ok(sounds.every(({ peak }) => peak > 0.01 && peak < 0.5))
    await choose('turnSound', 1)
    await click('개봉 효과 재생')
    await page.locator('.scene .upper-half').waitFor({ state: 'attached' })
    await page.locator('.scene .upper-half').waitFor({ state: 'detached' })
    await click('장 넘김 효과 재생')
    await page.locator('.scene .second').waitFor()
    await click('적용하기')
    await click('임시저장')
    await click('카드')
    await settings()
    assert.equal(await page.locator('[name=open] option:checked').textContent(), '책처럼 열기')
    await click('초기화')
    assert.ok(await page.getByLabel('개봉 소리 미리듣기').isDisabled())
    await click('적용하기')
    await click('생일 카드')
    await click('보름달')
    await page.locator('#effect').selectOption('1')
    await click('글씨체 선택')
    await screenshot(page, 'fonts')
    assert.equal(await page.locator('.font-list button').count(), 11)
    await page.getByText('고운바탕', { exact: true }).click()
    await click('미리보기')
    await click('카드 뒤집기')
    await page.locator('.preview .birthday .print-stamp.art-dusk').waitFor()
    await screenshot(page, 'card')
    await click('편집으로 돌아가기')
    assert.equal(await page.locator('textarea').inputValue(), message)
    await click('편지함')
    await click('임시보관함')
    await page.locator('.open-mail strong').click()
    await click('계속하기')
    await page.locator('.page.art-lake .print-stamp.art-lake').waitFor()
    await settings()
    for (const [key, value] of Object.entries(motion)) {
      assert.equal(
        await page.locator('.presentation select[name="' + key + '"]').inputValue(),
        String(value),
      )
    }
    await click('초기화')
    await page.locator('.presentation .close-box').click()
    assert.equal(await page.locator('textarea').inputValue(), message)
    for (const locked of [false, true]) {
      if (locked) {
        await click('비밀번호 설정')
        await page.locator('input[type=password]').fill('비밀편지 🔑')
        await click('설정하기')
      }
      await click('링크 만들기')
      const href = await page.getByLabel('편지 링크', { exact: true }).inputValue()
      await click('링크 복사')
      await click('복사 완료!')
      assert.equal(await page.evaluate(() => window.copiedLink), href)
      assert.ok(href.startsWith(url + '#'))
      assert.deepEqual(
        (await decodeLetter(href.split('#')[1], locked ? '비밀편지 🔑' : '')).motion,
        motion,
      )
      await click('닫기')
      const reader = await browser.newPage({ viewport })
      checkPage(reader)
      const requests = []
      reader.on('request', (r) => requests.push(r.url()))
      await reader.goto(href)
      if (locked) {
        await reader.locator('input').fill('잘못 입력')
        await reader.locator('button').click()
        await reader.locator('p:not(:empty)').waitFor()
        await reader.locator('input').fill('비밀편지 🔑')
        await reader.locator('button').click()
      }
      await reader.locator('.envelope').waitFor()
      assert.equal(await reader.evaluate(() => localStorage.getItem('linkter:mail:1')), null)
      assert.equal(await reader.locator('.compose-link').count(), 0)
      if (!locked) await screenshot(reader, 'mail')
      await reader.locator('.envelope').click()
      await reader.locator('.page:not(.turning-leaf)').waitFor()
      await reader.locator('.turning-leaf').waitFor({ state: 'detached' })
      assert.equal(await reader.locator('.paper-stack').count(), 0)
      assert.equal(await reader.locator('.body-text').textContent(), message)
      assert.equal(await reader.locator('button,input,textarea,select,nav,footer').count(), 0)
      assert.ok(requests.every((path) => !path.includes('/editor-') && !path.includes('#')))
      await screenshot(reader, 'read')
      await reader.getByRole('link', { name: '새 편지 쓰기' }).click()
      await reader.locator('textarea').waitFor()
      assert.equal(await reader.locator('textarea').inputValue(), '')
      assert.equal(reader.url(), url)
      await reader.getByRole('button', { name: '편지함' }).click()
      await reader.locator('.open-mail').waitFor()
      assert.equal(
        await reader.locator('.open-mail strong').textContent(),
        locked ? '비밀 편지' : 'From. 하늘이',
      )
      assert.equal(await reader.locator('[data-box=received] span').textContent(), '1')
      if (locked) {
        const storage = await reader.evaluate(() => JSON.stringify(localStorage))
        assert.ok(
          !storage.includes('생일') &&
            !storage.includes('하늘이') &&
            !storage.includes('비밀편지 🔑'),
        )
        await reader.locator('.open-mail').click()
        await reader.locator('.gate input').waitFor()
        await reader.getByRole('button', { name: '편지함으로 돌아가기' }).click()
      }
      await reader.close()
    }
    await click('편지함')
    await click('보낸 편지')
    await page.locator('.open-mail').first().waitFor()
    assert.equal(await page.locator('.open-mail').count(), 2)
    assert.equal(await page.locator('[data-box=received] span').textContent(), '0')
    assert.equal(await page.locator('[data-box=drafts] span').textContent(), '1')
    await page.getByLabel('편지 검색').fill('생일')
    assert.equal(await page.locator('.open-mail').count(), 1)
    await click('중요 표시')
    await page.getByLabel('편지 검색').fill('')
    await click('중요')
    assert.equal(await page.locator('.open-mail').count(), 1)
    await click('링크 복사')
    const ownLink = await page.evaluate(() => window.copiedLink)
    await page.locator('.open-mail').click()
    await click('봉투 열기')
    await page.locator('.preview .page:not(.turning-leaf)').waitFor()
    await click('편지함으로 돌아가기')
    await click('중요')
    await screenshot(page, 'mailbox')
    await click('내보내기')
    const downloading = page.waitForEvent('download')
    await click('파일 저장')
    const backup = await downloading
    assert.match(backup.suggestedFilename(), /^linkter-mailbox-.*\.json$/)
    const other = await browser.newPage({ viewport })
    checkPage(other)
    await other.goto(url)
    const press = (name) => other.getByRole('button', { name, exact: true }).click()
    await press('편지함')
    const importFile = async () => {
      const choosing = other.waitForEvent('filechooser')
      await press('불러오기')
      await (await choosing).setFiles(await backup.path())
      await press('추가하기')
    }
    await importFile()
    await other.getByText('편지 3통을 추가했습니다.').waitFor()
    await other.getByText('비밀 편지', { exact: true }).waitFor()
    assert.equal(await other.locator('.favorite[aria-pressed=true]').count(), 1)
    assert.equal(await other.locator('[data-box=drafts] span').textContent(), '1')
    await importFile()
    await other.getByText('새로 추가할 편지가 없습니다.').waitFor()
    assert.equal(await other.locator('.open-mail').count(), 2)
    await other.close()
    await page.locator('.tool.trash').first().click()
    await page.getByRole('dialog', { name: '편지 삭제' }).getByText('삭제', { exact: true }).click()
    assert.equal(await page.locator('.open-mail').count(), 1)
    await click('닫기')
    assert.equal(await page.locator('textarea').inputValue(), message)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(ownLink)
    await click('봉투 열기')
    await page.locator('.page').waitFor()
    const entries = await page.evaluate(() => JSON.parse(localStorage.getItem('linkter:mail:1')))
    assert.equal(entries.length, 1)
    assert.ok(entries[0].starred && entries[0].box === 'sent')
    const long = {
      ...blank(),
      paper: 14,
      to: '긴'.repeat(20),
      from: '이'.repeat(20),
      message: 'a'.repeat(970) + '<img src=x onerror=alert(1)>',
    }
    await page.goto(url + '#' + (await encodeLetter(long)))
    await page.locator('.card-face').click()
    await page.locator('.reading .page').waitFor()
    assert.equal(await page.locator('.compose-link').count(), 1)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.page-nav').waitFor()
    const checkStack = async () => {
      const [current, total] = (await page.locator('.page-nav span').textContent())
        .split('/')
        .map(Number)
      const left = page.locator('.paper-stack [data-side="-1"]:visible')
      const right = page.locator('.paper-stack [data-side="1"]:visible')
      assert.equal(await left.count(), Math.min(3, current - 1))
      assert.equal(await right.count(), Math.min(3, total - current))
      const front = await page.locator('.page:not(.turning-leaf)').boundingBox()
      if (current > 1) {
        const edge = await left.first().boundingBox()
        assert.ok(edge.x > 0 && edge.x < front.x)
      }
      if (current < total) {
        const edge = await right.first().boundingBox()
        assert.ok(
          edge.x + edge.width > front.x + front.width &&
            edge.x + edge.width < page.viewportSize().width,
        )
      }
    }
    const readAll = async (expected) => {
      let text = ''
      for (let i = 0; i < 200; i++) {
        await checkStack()
        text += await page.locator('.body-text').textContent()
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1),
        )
        if (!(await page.getByRole('button', { name: '다음 장' }).count())) break
        await page.keyboard.press('ArrowRight')
      }
      assert.equal(text, expected)
    }
    await readAll(long.message)
    assert.equal(await page.locator('img').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.keyboard.press('Enter')
    await page.locator('.card-face').waitFor()
    await page.goto(url + '#QADGxw')
    await page.locator('.reading .sheet').waitFor()
    assert.equal(await page.locator('.lines').textContent(), '안녕')
    await page.locator('.compose-link').click()
    await click('편지함')
    await page.locator('.open-mail').first().waitFor()
    assert.equal(await page.locator('[data-box=received] span').textContent(), '2')
    await page.getByLabel('자동 저장').uncheck()
    await page.goto(url + '#' + (await encodeLetter({ ...blank(), message: '저장하지 않을 글' })))
    await click('봉투 열기')
    await page.locator('.page').waitFor()
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('linkter:mail:1')).length),
      3,
    )
    const longLetter = {
      ...blank(),
      to: '여름',
      from: '겨울',
      message: (
        '조용한 바닷가에서 네 생각을 했어. 🌿\n\n' + '또 다른 계절이 오면 꼭 함께 오자.\n'
      ).repeat(19),
      parts: { print: 2, frame: 1, ruling: 1 },
    }
    await page.goto(url + '#' + (await encodeLetter(longLetter)))
    await click('봉투 열기')
    await page.locator('.page-nav').waitFor()
    await page.mouse.move(0, 0)
    await screenshot(page, 'book')
    const front = await page.locator('.page').boundingBox()
    await page.mouse.click(front.x + front.width + 2, front.y + front.height / 2)
    assert.match(await page.locator('.page-nav span').textContent(), /^2 /)
    await page.mouse.click(front.x - 2, front.y + front.height / 2)
    assert.match(await page.locator('.page-nav span').textContent(), /^1 /)
    assert.equal(await page.locator('.page-nav button:visible').count(), 1)
    const forward = page.getByRole('button', { name: '다음 장' })
    const back = page.getByRole('button', { name: '이전 장' })
    const lift = (button) =>
      button.evaluate((node) => new DOMMatrix(getComputedStyle(node, '::after').transform).a)
    assert.equal(await lift(forward), 0)
    assert.equal(
      await forward.locator('.icon').evaluate((node) => getComputedStyle(node).opacity),
      '0.5',
    )
    if (touch) {
      await forward.tap()
      assert.equal(await lift(forward), 0)
    } else {
      await forward.hover()
      await screenshot(page, 'fold')
      assert.equal(await lift(forward), 1)
      assert.equal(await forward.locator('em').textContent(), '2')
      await forward.click()
      await page.mouse.move(0, 0)
    }
    assert.equal(await page.locator('.page-nav button:visible').count(), 2)
    await screenshot(page, 'middle')
    assert.equal(await lift(forward), 0)
    assert.equal(await lift(back), 0)
    if (!touch) {
      await back.hover()
      assert.equal(await lift(back), 1)
      assert.equal(await back.locator('em').textContent(), '1')
    }
    await click('이전 장')
    await readAll(longLetter.message)
    assert.equal(await page.locator('.page-nav button:visible').count(), 1)
    await screenshot(page, 'last')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.keyboard.press('ArrowLeft')
    await page.locator('.turning-leaf').waitFor({ state: 'attached' })
    await page.locator('.turning-leaf').waitFor({ state: 'detached' })
    const current = async () =>
      Number((await page.locator('.page-nav span').textContent()).split('/')[0])
    const before = await current()
    const sheet = page.locator('.page:not(.turning-leaf)')
    const bounds = await sheet.boundingBox()
    await sheet.click({ position: { x: bounds.width - 12, y: bounds.height / 2 } })
    assert.equal(await current(), before + 1)
    await sheet.evaluate((node) => {
      const point = (x) => new Touch({ identifier: 1, target: node, clientX: x, clientY: 110 })
      node.dispatchEvent(new TouchEvent('touchstart', { touches: [point(40)] }))
      node.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(190)] }))
    })
    assert.equal(await current(), before)
    await page.setViewportSize({ width: 760, height: 360 })
    await page.waitForTimeout(250)
    await checkStack()
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1))
    assert.ok(
      await sheet
        .locator('.body-text')
        .evaluate((body) => body.clientHeight > 0 && body.scrollHeight <= body.clientHeight + 1),
    )
    await page.setViewportSize(viewport)
    for (const mode of [0, 1, 2, 3, 4]) {
      const choice = { open: mode, turn: mode, openSound: mode ? 5 : 0, turnSound: mode ? 1 : 0 }
      const letter = { ...longLetter, to: '봄', paper: touch ? 8 : 14, motion: choice }
      await page.goto(url + '#' + (await encodeLetter(letter)))
      const face = page.locator(touch ? '.envelope' : '.card-face:not(.turning-leaf)')
      await face.waitFor()
      const played = () =>
        page.evaluate(() => window.sounds.map((s) => Number(s.duration.toFixed(2))))
      assert.deepEqual(await played(), [])
      await face.click()
      if (touch && mode === 1) {
        // In the tilted envelope's own coordinates the paper only travels upward.
        const aligned = await face.evaluate((envelope) => {
          const insert = envelope.querySelector('.insert')
          const duration = envelope.getAnimations()[0].effect.getTiming().duration
          const animations = envelope.getAnimations({ subtree: true })
          const matrix = (node) => new DOMMatrix(getComputedStyle(node).transform)
          return [0.65, 0.76, 0.84].every((fraction) => {
            for (const animation of animations) animation.currentTime = duration * fraction
            const { a, b, c, d, e, f } = matrix(insert)
            return (
              Math.abs(matrix(envelope).b) > 0.1 &&
              a === 1 &&
              b === 0 &&
              c === 0 &&
              d === 1 &&
              e === 0 &&
              f < 0
            )
          })
        })
        assert.ok(aligned, 'letter stays parallel to the tilted envelope')
      }
      await page.locator('.page-nav').waitFor()
      if (mode === 2) {
        await page.locator(touch ? '.lower-half' : '.hinged-cover').waitFor({ state: 'attached' })
        await page.waitForTimeout(150)
        await page.screenshot({ path: '.check/opening' + viewport.width + '.png' })
      }
      await page.locator('.arriving, .turning-leaf').first().waitFor({ state: 'detached' })
      await page.keyboard.press('ArrowLeft')
      assert.deepEqual(await played(), mode ? [0.25] : [])
      await page.keyboard.press('ArrowRight')
      assert.equal(await current(), 2)
      if (mode !== 4) await page.locator('.turning-leaf').waitFor({ state: 'attached' })
      else assert.equal(await page.locator('.turning-leaf').count(), 0)
      await page.locator('.turning-leaf').waitFor({ state: 'detached' })
      await page.keyboard.press('ArrowLeft')
      await page.locator('.turning-leaf').waitFor({ state: 'detached' })
      assert.equal(await current(), 1)
      assert.deepEqual(await played(), mode ? [0.25, 0.48, 0.48] : [])
      if (!touch) {
        await page.keyboard.press('Enter')
        await face.waitFor()
        await page.locator('.arriving').waitFor({ state: 'detached' })
        await face.click()
        await page.locator('.page-nav').waitFor()
      }
    }
    await page.close()
    console.log(
      'Verified editor, draft, preview, clipboard, isolated reader and long letter at width',
      viewport.width,
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
