import { esc, slug } from './layout.mjs'
import { isLiteralColor } from './extract.mjs'

export const h2 = (t, extra = '') => `<h2 id="${slug(t)}" class="text-lg font-bold text-text-strong mt-12 mb-3 scroll-mt-16">${esc(t)}${extra}</h2>`
export const h3 = (t) => `<h3 id="${slug(t)}" class="text-base font-bold text-text-strong mt-7 mb-2 scroll-mt-16">${esc(t)}</h3>`
export const p = (t) => `<p class="mb-3 leading-6">${t}</p>`
export const code = (t) => `<code class="font-mono text-[0.92em] px-1 py-px rounded bg-bg-hover text-text-strong">${esc(t)}</code>`
export const note = (t) => `<div class="mb-4 px-3 py-2 rounded-lg border border-border bg-bg-accent text-[13px] leading-5">${t}</div>`

export function table(headers, rows, { mono = [] } = {}) {
  const th = headers.map((h) => `<th class="text-left font-medium text-text-strong px-3 py-2 border-b border-border-strong whitespace-nowrap">${esc(h)}</th>`).join('')
  const tr = rows
    .map((r) => `<tr>${r.map((c, i) => `<td class="px-3 py-2 border-b border-border align-top${mono.includes(i) ? ' font-mono text-[12px]' : ''}">${c ?? ''}</td>`).join('')}</tr>`)
    .join('')
  return `<div class="mb-5 overflow-x-auto rounded-lg border border-border bg-card"><table class="w-full text-[13px] leading-5 border-collapse"><thead class="bg-bg-accent"><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`
}

/** A swatch painted from a CSS variable: it follows the theme picked in the top bar. */
export const liveSwatch = (name, size = 'size-6') =>
  `<span class="inline-block ${size} rounded-md border border-border-strong align-middle" style="background:var(${name})" aria-hidden="true"></span>`

/** A swatch of a fixed value (used for the Light and Dark columns). */
export const fixedSwatch = (value) =>
  isLiteralColor(value)
    ? `<span class="inline-block size-4 rounded border border-border-strong align-middle mr-1.5" style="background:${esc(value)}" aria-hidden="true"></span>`
    : ''

export const valueCell = (value) =>
  value === undefined
    ? '<span class="text-muted">not set</span>'
    : `${fixedSwatch(value)}<span class="font-mono text-[12px] break-all">${esc(value)}</span>`

export function card(inner, cls = '') {
  return `<div class="rounded-lg border border-border bg-card p-4 ${cls}">${inner}</div>`
}

/** WCAG relative luminance and contrast ratio for #rrggbb / #rgb literals. */
function rgb(v) {
  const m = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return null
  let h = m[1]
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
export function contrast(a, b) {
  const x = rgb(a), y = rgb(b)
  if (!x || !y) return null
  const [l1, l2] = [lum(x), lum(y)].sort((m, n) => n - m)
  return (l1 + 0.05) / (l2 + 0.05)
}
