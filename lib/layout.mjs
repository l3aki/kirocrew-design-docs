// Page shell: rail, top bar, content, table of contents. Uses the app's own tokens and Tailwind utilities.
import { source } from './extract.mjs'

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const slug = (s) => String(s).toLowerCase().replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const REPO = 'https://github.com/kirodotdev/KiroCrew'
export const blob = (rel, line) => `${REPO}/blob/${source.commit}/website/${rel}${line ? `#L${line}` : ''}`

const ICON = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
}
export const icon = (n, cls = 'size-4') =>
  `<svg class="${cls} lucide-inline shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`

export function navHtml(nav, current) {
  return nav
    .map((g) => {
      const items = g.items
        .map((it) => {
          const active = it.url === current || (it.prefix && current.startsWith(it.prefix))
          const cls = active
            ? 'bg-accent-subtle text-text-strong'
            : 'text-muted hover:bg-bg-hover hover:text-text'
          return `<a href="${it.url}" class="flex items-center gap-2.5 py-2 px-2.5 rounded-md text-sm no-underline ${cls}"${active ? ' aria-current="page"' : ''}>${esc(it.title)}</a>`
        })
        .join('')
      const head = g.group
        ? `<div class="px-2.5 pt-4 pb-1 text-[11px] font-medium uppercase tracking-[.04em] text-muted">${esc(g.group)}</div>`
        : ''
      return head + `<div class="flex flex-col gap-px">${items}</div>`
    })
    .join('')
}

export function themeOptions(themes) {
  return themes.map((t) => `<option value="${t.value}">${esc(t.label)}</option>`).join('')
}

export function renderPage({ url, title, description, body, nav, themes, toc = true, wide = false, section }) {
  const headings = []
  for (const m of body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    headings.push({ level: +m[1], id: m[2], text: m[3].replace(/<[^>]*>/g, '') })
  }
  const tocHtml =
    toc && headings.length > 2
      ? `<nav aria-label="On this page" class="hidden xl:block w-[200px] shrink-0 sticky top-[58px] self-start max-h-[calc(100vh-74px)] overflow-y-auto pb-8">
  <div class="text-[11px] font-medium uppercase tracking-[.04em] text-muted mb-2">On this page</div>
  <ul class="flex flex-col gap-1 list-none">${headings
    .map((h) => `<li class="${h.level === 3 ? 'pl-3' : ''}"><a data-toc href="#${h.id}" class="block text-[13px] leading-5 text-muted no-underline hover:text-text">${esc(h.text)}</a></li>`)
    .join('')}</ul></nav>`
      : ''
  const fullTitle = url === '/' ? 'Kiro Crew Design System' : `${title} · Kiro Crew Design System`
  return `<!doctype html>
<html lang="en" data-theme="kiro-light" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || '')}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<script>(function(){try{var r=document.documentElement,t=localStorage.getItem('kcd.theme')||'kiro',m=localStorage.getItem('kcd.mode')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.theme=t==='emerald'?m:t+'-'+m;r.dataset.mode=m;r.dataset.palette=t}catch(e){}})()</script>
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/site.js" defer></script>
</head>
<body class="min-h-full">
<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-card focus:text-text-strong focus:px-3 focus:py-2 focus:rounded-md focus:border focus:border-border">Skip to content</a>
<div class="relative z-[1] flex min-h-screen">
  <aside id="rail" class="hidden md:flex md:flex-col shrink-0 w-[236px] h-screen sticky top-0 p-2">
    <div class="flex flex-col flex-1 min-h-0 bg-bg-elevated border border-border rounded-xl shadow-sm overflow-hidden">
      <a href="/" class="flex items-center gap-2.5 px-4 pt-4 pb-2 no-underline text-text-strong">
        <span class="text-[15px] font-bold leading-5">Kiro Crew</span><span class="text-[11px] text-muted font-mono">design system</span>
      </a>
      <nav aria-label="Primary" class="flex-1 overflow-y-auto px-2 pb-3">${navHtml(nav, url)}</nav>
      <div class="px-4 py-3 border-t border-border text-[11px] leading-4 text-muted">
        Generated from <a class="text-muted underline" href="${REPO}/tree/${source.commit}/website">KiroCrew ${esc(source.commitShort)}</a>
      </div>
    </div>
  </aside>
  <div class="flex-1 min-w-0 flex flex-col">
    <header class="sticky top-0 z-30 h-[42px] flex items-center gap-2 px-3 bg-chrome border-b border-border backdrop-blur">
      <button type="button" id="rail-toggle" aria-label="Open navigation" aria-expanded="false" class="md:hidden p-[4px] rounded text-muted hover:text-text hover:bg-bg-hover bg-transparent border-none">${icon('menu')}</button>
      <button type="button" id="search-open" class="flex items-center gap-2 h-7 px-2.5 rounded-lg text-[13px] text-muted bg-bg-elevated border border-border hover:text-text min-w-[160px] md:min-w-[280px]">
        ${icon('search', 'size-3.5')}<span>Search</span><kbd class="ml-auto font-mono text-[11px]">/</kbd>
      </button>
      <div class="ml-auto flex items-center gap-2">
        <label class="sr-only" for="theme-select">Theme</label>
        <select id="theme-select" class="h-7 px-2 rounded-md text-[13px] bg-bg-elevated text-text border border-border max-w-[150px]">${themeOptions(themes)}</select>
        <button type="button" id="mode-toggle" aria-label="Switch between light and dark" class="p-[4px] rounded text-muted hover:text-text hover:bg-bg-hover bg-transparent border-none"><span class="hidden [[data-mode=dark]_&]:inline">${icon('sun')}</span><span class="[[data-mode=dark]_&]:hidden">${icon('moon')}</span></button>
        <a href="${REPO}" aria-label="KiroCrew on GitHub" class="p-[4px] rounded text-muted hover:text-text hover:bg-bg-hover">${icon('github')}</a>
      </div>
    </header>
    <div class="flex-1 flex justify-center gap-10 px-4 md:px-8 py-8">
      <main id="main" class="min-w-0 w-full ${wide ? 'max-w-[1080px]' : 'max-w-[760px]'}">
        ${section ? `<div class="text-[12px] text-muted mb-1.5">${esc(section)}</div>` : ''}
        <h1 class="text-2xl font-bold tracking-[-0.025em] text-text-strong leading-8 mb-2">${esc(title)}</h1>
        ${description ? `<p class="text-text mb-6 max-w-[640px]">${esc(description)}</p>` : '<div class="mb-6"></div>'}
        ${body}
        <footer class="mt-16 pt-4 border-t border-border text-[12px] text-muted leading-4">
          Values on this site are read from the KiroCrew source at commit <a class="underline" href="${REPO}/commit/${source.commit}">${esc(source.commitShort)}</a> (${esc(source.commitDate.slice(0, 10))}). If this site and the code disagree, the code wins.
          <a class="underline" href="/about/">How this site is generated</a>
        </footer>
      </main>
      ${tocHtml}
    </div>
  </div>
</div>
<div id="search-modal" hidden class="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50" role="dialog" aria-modal="true" aria-label="Search">
  <div class="w-full max-w-[560px] bg-bg-elevated border border-border rounded-xl shadow-lg overflow-hidden">
    <input id="search-input" type="search" autocomplete="off" placeholder="Search tokens, components, guidelines" class="w-full px-4 py-3 bg-transparent text-text-strong text-sm border-0 border-b border-border outline-hidden">
    <ul id="search-results" class="list-none max-h-[50vh] overflow-y-auto p-1"></ul>
  </div>
</div>
</body>
</html>`
}
