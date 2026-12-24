import { stamps } from '../catalog.js'
export function stamp(index) {
  const [art, , artist] = stamps[index]
  if (art === 'none') return ''
  const label = artist ? '' : '<span>POST</span>'
  return `<span class="stamp-shadow"><span class="print-stamp art-${art}">${label}</span></span>`
}
export function postmark(id) {
  if (id === 4) return ''
  return `<div class="frank" aria-hidden="true">${stamp(id)}
 <svg viewBox="0 0 182 90" fill="none" stroke="currentColor" stroke-width="1.35">
 <circle cx="136" cy="45" r="40"/><circle cx="136" cy="45" r="36"/>
 <path d="M104 31h65M104 57h65M1 25q15 7 32 0t32 0t32 0M1 35q15 7 32 0t32 0t32 0M1 45q15 7 32 0t32 0t32 0M1 55q15 7 32 0t32 0t32 0M1 65q15 7 32 0t32 0t32 0"/>
 <g stroke="none" text-anchor="middle" fill="currentColor" font-family="Georgia,serif">
 <text x="136" y="27" font-size="10" letter-spacing="1">LINKTER</text><text x="136" y="71" font-size="11" letter-spacing="2">POST</text>
 <text x="136" y="49" font-size="13">✧  AIR  ✧</text></g></svg></div>`
}
