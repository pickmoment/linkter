import { icon } from '../art/icons.js'
export function desktop(app) {
  app.innerHTML = `
 <header class="top"><div class="nav">
 <hgroup>
 <h1>${icon('plane')}Linkter</h1>
 <p>링크로 보내는 편지</p>
 </hgroup>
 <nav><button data-action="new">${icon('plus')}새 편지</button>
 <button data-action="mailbox">${icon('mail')}편지함</button>
 <button data-action="help" aria-label="사용 안내" title="사용 안내">${icon('question')}</button></nav>
 </div></header>
 <div class="workspace">
 <section class="writing">
 <div class="paper-area"></div>
 <div class="status"><button data-action="save">${icon('save')}임시저장</button><output></output></div>
 </section>
 <aside aria-label="디자인 설정">
 <div class="settings"></div>
 <button class="privacy" data-action="password" aria-pressed="false">${icon('lock')}비밀번호 설정 <i></i></button>
 <div class="buttons"><button class="btn" data-action="preview">${icon('eye')}미리보기</button>
 <button class="btn primary" data-action="share">${icon('link')}링크 만들기</button></div>
 </aside>
 </div><div class="toast" role="status"></div>`
}
