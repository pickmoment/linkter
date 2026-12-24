import './style/base.css'
import './style/fonts.css'
import './style/letter.css'
import './style/cards.css'

const app = document.querySelector('#app')
if (location.href.includes('#')) {
  document.title = 'Linkter · 도착한 편지'
  const { openLink } = await import('./reader.js')
  openLink(app, location.hash.slice(1))
} else {
  const { mountEditor } = await import('./editor/index.js')
  mountEditor(app)
}
addEventListener('hashchange', () => location.reload())
