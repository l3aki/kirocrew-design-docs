import { Marked } from 'marked'
import { esc, slug, blob } from './layout.mjs'

const T = {
  h: 'text-text-strong font-bold',
}

/** Render markdown from the KiroCrew repo. `from` is the repo path of the file (for relative links). */
export function md(text, { from = 'DESIGN.md', docSlugs = [], level = 2 } = {}) {
  const marked = new Marked({ gfm: true })
  const base = from.includes('/') ? from.slice(0, from.lastIndexOf('/')) : ''
  const resolve = (href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return href
    const [path, hash] = href.split('#')
    const parts = (base ? base.split('/') : []).concat(path.split('/'))
    const out = []
    for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.' && p) out.push(p) }
    let rel = out.join('/')
    const m = rel.match(/^docs\/([\w-]+)\.md$/)
    if (m && docSlugs.includes(m[1])) return `/docs/${m[1]}/${hash ? '#' + hash : ''}`
    // The file lives in the repo, one level above website/ when the path leaves it.
    const web = !rel.startsWith('..') && !rel.startsWith('../')
    return web ? blob(rel) + (hash ? '#' + hash : '') : `https://github.com/kirodotdev/KiroCrew/blob/main/${rel.replace(/^(\.\.\/)+/, '')}`
  }
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens)
        const d = Math.min(6, depth + (level - 2))
        const id = slug(inner)
        const cls = d === 2 ? 'text-lg mt-10 mb-3 scroll-mt-16' : d === 3 ? 'text-base mt-7 mb-2 scroll-mt-16' : 'text-sm mt-5 mb-2 scroll-mt-16'
        return `<h${d} id="${id}" class="${T.h} ${cls}">${inner}</h${d}>\n`
      },
      paragraph({ tokens }) { return `<p class="mb-3 leading-6">${this.parser.parseInline(tokens)}</p>\n` },
      link({ href, tokens }) {
        const url = resolve(href)
        const ext = /^https?:/.test(url)
        return `<a href="${esc(url)}" class="text-[var(--minor-link)] underline"${ext ? ' rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`
      },
      list(token) {
        const tag = token.ordered ? 'ol' : 'ul'
        const body = token.items.map((i) => this.listitem(i)).join('')
        return `<${tag} class="mb-3 pl-5 ${token.ordered ? 'list-decimal' : 'list-disc'} flex flex-col gap-1.5 leading-6">${body}</${tag}>\n`
      },
      code({ text }) {
        return `<pre class="mb-4 p-3 rounded-md bg-bg-accent border border-border overflow-x-auto font-mono text-[13px] leading-5"><code>${esc(text)}</code></pre>\n`
      },
      codespan({ text }) {
        return `<code class="font-mono text-[0.92em] px-1 py-px rounded bg-bg-hover text-text-strong">${text}</code>`
      },
      blockquote({ tokens }) {
        return `<blockquote class="mb-4 pl-3 border-l-2 border-border-strong text-muted">${this.parser.parse(tokens)}</blockquote>\n`
      },
      hr() { return '<hr class="my-8 border-border">\n' },
      table(token) {
        const head = token.header.map((c, i) => `<th class="text-left font-medium text-text-strong px-3 py-2 border-b border-border-strong whitespace-nowrap">${this.parser.parseInline(c.tokens)}</th>`).join('')
        const rows = token.rows
          .map((r) => `<tr>${r.map((c) => `<td class="px-3 py-2 border-b border-border align-top">${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`)
          .join('')
        return `<div class="mb-5 overflow-x-auto rounded-lg border border-border bg-card"><table class="w-full text-[13px] leading-5 border-collapse"><thead class="bg-bg-accent"><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`
      },
      strong({ tokens }) { return `<strong class="font-bold text-text-strong">${this.parser.parseInline(tokens)}</strong>` },
    },
  })
  return marked.parse(text)
}
