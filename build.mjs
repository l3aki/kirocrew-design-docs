// node build.mjs  ->  dist/ (static site)
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import {
  ROOT, V, W, source, loadThemes, resolvePalette, rootTokens, tailwindTheme, designMd, repoDocs, sourceText, colorGroup,
} from './lib/extract.mjs'
import { renderPage, esc, slug, blob } from './lib/layout.mjs'
import { h2, h3, p, code, note, table, valueCell, card } from './lib/ui.mjs'
import { md } from './lib/md.mjs'
import * as F from './lib/foundations.mjs'
import { loadComponents, componentIndex, componentPage, CATEGORIES } from './lib/components.mjs'

const DIST = join(ROOT, 'dist')
rmSync(DIST, { recursive: true, force: true })
mkdirSync(DIST, { recursive: true })

/* ── data ── */
const themes = loadThemes()
const palettes = {}
for (const t of themes) for (const mode of ['dark', 'light']) palettes[`${t.value}:${mode}`] = resolvePalette(t.dataTheme(mode)).vars
const tw = tailwindTheme()
const { front, sections } = designMd()
const docs = repoDocs()
const docSlugs = docs.map((d) => d.slug)
const comps = loadComponents()
const root = rootTokens()
const ctx = { themes, palettes, tw, front, sections, docSlugs, root }
const mdo = (t, from = 'DESIGN.md', level = 3) => md(t, { from, docSlugs, level })

/* ── navigation ── */
const docTitle = (d) => (d.text.match(/^# (.+)$/m)?.[1] || d.slug).replace(/[`*]/g, '')
const nav = [
  { group: null, items: [{ title: 'Overview', url: '/' }] },
  {
    group: 'Foundations',
    items: [
      { title: 'Colors', url: '/foundations/colors/' },
      { title: 'Themes', url: '/foundations/themes/', prefix: '/foundations/themes/' },
      { title: 'Typography', url: '/foundations/typography/' },
      { title: 'Spacing', url: '/foundations/spacing/' },
      { title: 'Radius and elevation', url: '/foundations/radius-and-elevation/' },
      { title: 'Motion', url: '/foundations/motion/' },
    ],
  },
  { group: 'Layout', items: [{ title: 'Shell and pages', url: '/layout/' }, { title: 'Responsive behavior', url: '/layout/responsive/' }] },
  { group: 'Components', items: [{ title: `All components (${comps.length})`, url: '/components/', prefix: '/components/' }] },
  {
    group: 'Guidelines',
    items: [
      { title: "Do's and don'ts", url: '/guidelines/dos-and-donts/' },
      { title: 'UI copy', url: '/guidelines/ui-copy/' },
      { title: 'Working with the system', url: '/guidelines/iteration/' },
      { title: 'Figma file', url: '/figma/' },
    ],
  },
  { group: 'Reference docs', items: docs.filter((d) => d.slug !== 'README').map((d) => ({ title: docTitle(d), url: `/docs/${d.slug}/` })) },
  { group: 'About', items: [{ title: 'Sources and checks', url: '/about/' }] },
]

/* ── page writer + search index ── */
const pages = []
const search = []
function write(url, opts) {
  const html = renderPage({ ...opts, url, nav, themes })
  const dir = join(DIST, url)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
  pages.push(url)
  const text = opts.body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim()
  search.push({ u: url, t: opts.title, h: opts.title, x: text.slice(0, 600), k: opts.section || '' })
  for (const m of opts.body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    search.push({ u: `${url}#${m[2]}`, t: opts.title, h: m[3].replace(/<[^>]*>/g, ''), x: '', k: opts.section || '' })
  }
}

/* ── overview ── */
{
  const kiro = palettes['kiro:dark']
  const stats = [
    [String(themes.length), 'themes, each with Dark and Light'],
    [String(Object.keys(palettes['kiro:dark']).filter((k) => colorGroup(k) !== 'Other' && colorGroup(k) !== 'Shadows' && !k.startsWith('--ctx-')).length), 'color tokens per palette'],
    [String(comps.length), 'documented components'],
    [String(Object.keys(front.typography).length), 'type styles'],
  ]
  const links = [
    ['Colors', '/foundations/colors/', 'Every token with its Light and Dark value and Tailwind name.'],
    ['Themes', '/foundations/themes/', 'All 21 palettes. Apply any of them to this site.'],
    ['Components', '/components/', 'Real markup, props, states and source lines.'],
    ['Shell and pages', '/layout/', 'Rail, top bar, sessions sidebar, composer geometry.'],
  ]
  let body = `<div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">${stats.map(([n, l]) => `<div class="rounded-md border border-border bg-card px-4 py-3.5 shadow-sm"><div class="text-2xl font-bold tracking-tight leading-none text-text-strong">${n}</div><div class="text-[13px] text-muted mt-1.5 leading-5">${esc(l)}</div></div>`).join('')}</div>`
  body += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">${links.map(([t, u, d]) => `<a href="${u}" class="rounded-lg border border-border bg-card p-3 no-underline hover:border-border-strong"><span class="block text-[14px] font-bold text-text-strong mb-1">${esc(t)}</span><span class="block text-[13px] leading-5 text-muted">${esc(d)}</span></a>`).join('')}</div>`
  body += h2('What this is') + mdo(sections['Overview'])
  body += note(`This site is generated from the KiroCrew source (commit <a class="underline" href="https://github.com/kirodotdev/KiroCrew/commit/${source.commit}">${esc(source.commitShort)}</a>), not drawn by hand. See <a class="underline" href="/about/">Sources and checks</a>.`)
  write('/', { title: 'Kiro Crew Design System', description: front.description.split('. ').slice(0, 2).join('. ') + '.', body, toc: true })
}

/* ── foundations ── */
write('/foundations/colors/', { title: 'Colors', section: 'Foundations', description: 'Semantic color tokens, resolved from the theme palettes. Components use these tokens, never a hex.', body: F.colorsPage(ctx), wide: true })
write('/foundations/themes/', { title: 'Themes', section: 'Foundations', description: `${themes.length} themes, each with its own Dark and Light palette.`, body: F.themesPage(ctx), wide: true })
for (const t of themes) {
  write(`/foundations/themes/${t.value}/`, { title: `${t.label} theme`, section: 'Themes', description: `All color tokens of the ${t.label} theme in Dark and Light.`, body: F.themeDetail(ctx, t), wide: true })
}
write('/foundations/typography/', { title: 'Typography', section: 'Foundations', description: 'Space Grotesk for the interface, JetBrains Mono for code, in a small scale.', body: F.typographyPage(ctx) })
write('/foundations/spacing/', { title: 'Spacing', section: 'Foundations', description: 'A 4px base unit and the steps the code uses.', body: F.spacingPage(ctx) })
write('/foundations/radius-and-elevation/', { title: 'Radius and elevation', section: 'Foundations', description: 'Corner radii, shadows and the surface ladder.', body: F.radiusPage(ctx) })
write('/foundations/motion/', { title: 'Motion', section: 'Foundations', description: 'Animations declared in the Tailwind bridge, with their keyframes.', body: F.motionPage(ctx) })

/* ── layout ── */
{
  const c = front.components
  const num = (s) => parseInt(s, 10)
  const scale = 0.55
  const rail = num(c['rail-card'].width), railC = num(c['rail-card-collapsed'].width), side = num(c['sessions-card'].width), top = num(c['top-bar'].height)
  const schem = (r, label) => `<div class="inline-flex flex-col gap-2 mr-4 mb-3 align-top"><div class="text-[12px] text-muted">${label}</div>
  <div class="rounded-lg border border-border bg-bg-accent p-2" style="width:${(r + side + 360) * scale + 16}px">
    <div class="flex gap-2" style="height:${230}px">
      <div class="rounded-xl border border-border bg-bg-elevated shadow-sm text-[10px] text-muted flex items-end justify-center pb-1" style="width:${r * scale}px">rail ${r}</div>
      <div class="rounded-xl border border-border bg-bg-elevated shadow-sm text-[10px] text-muted flex items-end justify-center pb-1" style="width:${side * scale}px">sessions ${side}</div>
      <div class="flex-1 flex flex-col gap-2"><div class="bg-chrome border border-border rounded text-[10px] text-muted flex items-center justify-center" style="height:${top * scale + 8}px">top bar ${top}</div><div class="flex-1 rounded-lg border border-border bg-bg flex items-center justify-center text-[10px] text-muted">page</div></div>
    </div></div></div>`
  let body = note('Schematic drawn from the component sizes in the <code class="font-mono text-[0.92em]">DESIGN.md</code> front matter, scaled to 55%. It shows proportions, not a screenshot.')
  body += schem(rail, `Expanded rail (${rail}px card)`) + schem(railC, `Collapsed rail (${railC}px card)`)
  body += mdo(sections['Layout'], 'DESIGN.md', 2)
  write('/layout/', { title: 'Shell and pages', section: 'Layout', description: 'Rail, top bar, sessions sidebar, composer and page layout.', body })
  write('/layout/responsive/', { title: 'Responsive behavior', section: 'Layout', description: 'Phone and desktop forms, touch targets and gutters.', body: mdo(sections['Responsive Behavior'], 'DESIGN.md', 2) + p(`Read ${`<a class="underline text-[var(--minor-link)]" href="/docs/narrow-viewport/">narrow viewport</a>`} and ${`<a class="underline text-[var(--minor-link)]" href="/docs/page-layout/">page layout</a>`} for gutters, zoom and touch.`) })
}

/* ── components ── */
write('/components/', { title: 'Components', section: 'Components', description: 'The shared interface components, rendered with the real CSS.', body: componentIndex(comps), wide: true })
for (const c of comps) {
  write(`/components/${c.slug}/`, { title: c.name, section: `Components · ${c.category}`, description: c.summary, body: componentPage(c, comps), wide: true })
  for (const pr of c.props || []) search.push({ u: `/components/${c.slug}/#props`, t: c.name, h: `${c.name} prop ${pr.name}`, x: pr.description || '', k: 'Props' })
}

/* ── guidelines ── */
const dd = sections["Do's and Don'ts"]
const uiCopyIdx = dd.indexOf('### UI copy: show, don')
write('/guidelines/dos-and-donts/', { title: "Do's and don'ts", section: 'Guidelines', description: 'Rules that are enforced by a test, by AUTOSDE.yaml, or by review.', body: mdo(dd.slice(0, uiCopyIdx), 'DESIGN.md', 2) })
write('/guidelines/ui-copy/', { title: 'UI copy: show, don\'t describe', section: 'Guidelines', description: 'A line of copy stays on the screen only if a user would make a real mistake without it.', body: mdo(dd.slice(uiCopyIdx).replace(/^### UI copy: show, don't describe\n/, ''), 'DESIGN.md', 2) })
write('/guidelines/iteration/', { title: 'Working with the system', section: 'Guidelines', description: 'How to change a screen without breaking the design system.', body: h2('Iteration guide') + mdo(sections['Iteration Guide']) + h2('Known gaps') + mdo(sections['Known Gaps']) + h2('Related documents') + mdo(sections['Related documents']) })
write('/figma/', { title: 'Figma file', section: 'Guidelines', description: 'The Figma mirror of this system and the rules for editing it.', body: mdo(sections['Design source (Figma)'], 'DESIGN.md', 2) })

/* ── repo docs ── */
for (const d of docs) {
  const t = docTitle(d)
  const body = md(d.text.replace(/^# .+\n/, ''), { from: `docs/${d.file}`, docSlugs, level: 2 })
  const intro = note(`Rendered from <a class="underline" href="${blob('docs/' + d.file)}">website/docs/${esc(d.file)}</a> in the KiroCrew repository.`)
  write(`/docs/${d.slug}/`, { title: t, section: 'Reference docs', description: '', body: intro + body })
}

/* ── about: sources and automatic checks ── */
{
  const L = palettes['kiro:light'], D = palettes['kiro:dark']
  const map = { bg: '--bg', 'bg-accent': '--bg-accent', 'bg-elevated': '--bg-elevated', 'bg-hover': '--bg-hover', card: '--card', panel: '--panel', text: '--text', 'text-strong': '--text-strong', muted: '--muted', border: '--border', 'border-strong': '--border-strong', primary: '--accent', 'on-primary': '--accent-fg', 'primary-hover': '--accent-hover', 'primary-subtle': '--accent-subtle', ok: '--ok', warn: '--warn', danger: '--danger', info: '--info', aim: '--aim' }
  const rows = []
  let ok = 0, bad = 0
  for (const [k, v] of Object.entries(front.colors)) {
    const dark = k.startsWith('dark-')
    const key = dark ? k.slice(5) : k
    const tok = map[key]
    if (!tok) continue
    const code_ = (dark ? D : L)[tok]
    // A translucent code value is compared as the opaque fill it makes on the canvas (--bg of the same mode).
    const flat = (val, bg) => {
      const m = String(val).match(/^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/)
      const b = String(bg).match(/^#([0-9a-f]{6})$/i)
      if (!m || !b) return null
      const a = parseFloat(m[4])
      const ch = [m[1], m[2], m[3]].map((c, i) => Math.round(+c * a + parseInt(b[1].slice(i * 2, i * 2 + 2), 16) * (1 - a)))
      return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('')
    }
    const flattened = code_ && flat(code_, (dark ? D : L)['--bg'])
    const same = code_ && (code_.toLowerCase() === String(v).toLowerCase() || (flattened && flattened === String(v).toLowerCase()))
    same ? ok++ : bad++
    if (!same) rows.push([code(k), valueCell(String(v)), code(tok), valueCell(code_), '<span class="text-danger-text">differs</span>'])
  }
  const rmap = { default: '--radius', sm: '--radius-sm', md: '--radius-md', lg: '--radius-lg', xl: '--radius-xl' }
  const radiusRows = []
  const tokVal = (n) => root.find((r) => r.name === n)?.value ?? tw.entries.find((e) => e.name === n && !/var\(/.test(e.value))?.value
  for (const [k, n] of Object.entries(rmap)) {
    const cv = tokVal(n)
    const same = cv === front.rounded[k]
    same ? ok++ : bad++
    if (!same) radiusRows.push([code('rounded.' + k), valueCell(front.rounded[k]), code(n), valueCell(cv), '<span class="text-danger-text">differs</span>'])
  }
  // Component radius claims against the class strings in ui.tsx.
  const ui = sourceText('src/components/ui.tsx')
  const claimed = (k) => String(front.components[k].rounded).replace(/[{}]/g, '').replace('rounded.', '')
  const claims = [
    ['card', claimed('card'), /border border-border bg-card (rounded-[a-z0-9]+)/, 'Card (framed)'],
    ['button-default', claimed('button-default'), /busy-cue inline-flex[^`]*?(rounded-[a-z0-9]+) border/, 'Btn'],
    ['input', claimed('input'), /FIELD_CLASS = '[^']*?(rounded-[a-z0-9]+)/, 'Input'],
    ['badge', claimed('badge'), /inline-flex items-center gap-1 px-2 py-\[2px\] (rounded-[a-z0-9]+)/, 'Badge'],
  ]
  const claimRows = claims.map(([k, exp, re, label]) => {
    const got = ui.match(re)?.[1]?.replace('rounded-', '') ?? 'not found'
    const same = got === exp
    same ? ok++ : bad++
    return [code(`components.${k}.rounded`), `<span class="font-mono text-[12px]">${exp}</span>`, `<span class="font-mono text-[12px]">${esc(label)}: rounded-${esc(got)}</span>`, same ? '<span class="text-ok-text">matches</span>' : '<span class="text-danger-text">differs</span>']
  })

  let body = h2('Pinned source') + table(['Item', 'Value'], [
    ['Repository', `<a class="underline text-[var(--minor-link)]" href="${source.repository}">${esc(source.repository)}</a>`],
    ['Commit', `<a class="underline text-[var(--minor-link)]" href="${source.repository}/commit/${source.commit}">${esc(source.commit)}</a>`],
    ['Commit subject', esc(source.commitSubject)],
    ['Commit date', esc(source.commitDate)],
    ['Synced', esc(source.syncedAt)],
    ['Uncommitted files in website/', source.uncommittedInWebsite.length ? source.uncommittedInWebsite.map((f) => code(f)).join('<br>') : 'none'],
  ])
  if (source.uncommittedInWebsite.some((f) => /DESIGN\.md/.test(f))) body += note('<code class="font-mono text-[0.92em]">website/DESIGN.md</code> is not committed upstream yet. This site reads the working copy that was synced from the local checkout.')
  body += h2('How it is generated')
  body += `<ol class="mb-4 pl-5 list-decimal flex flex-col gap-1.5 leading-6"><li><code class="font-mono text-[0.92em]">npm run sync</code> copies the design source files (CSS, DESIGN.md, docs, component sources, stories) from a KiroCrew checkout into <code class="font-mono text-[0.92em]">vendor/kirocrew/</code>.</li><li><code class="font-mono text-[0.92em]">npm run build</code> parses those files: theme palettes, tokens, the Tailwind bridge, DESIGN.md, docs and component sources. It renders pages, then compiles the app's own stylesheet over them with Tailwind.</li><li><code class="font-mono text-[0.92em]">npm run verify</code> fails when a component example uses a CSS class that is not in the source.</li></ol>`
  body += p(`Components are written as static markup in ${code('content/components/')}. The markup is the DOM the real component renders, and the app's real stylesheet styles it. Hover, focus and animation states cannot be shown on a static page, so they are listed from the classes instead.`)
  body += h2('DESIGN.md compared with the code')
  body += p(`Run on every build. ${ok} values match, ${bad} differ. The code is the source of truth, so a row here means <code class="font-mono text-[0.92em]">DESIGN.md</code> needs a fix, not the code. A translucent code value is compared as the opaque fill it makes on the canvas. Typography, spacing and shell sizes cannot be checked this way and are not listed.`)
  body += h3('Color values')
  body += rows.length ? table(['DESIGN.md key', 'DESIGN.md', 'CSS variable', 'Code (Kiro)', ''], rows) : p('All checked color values match.')
  body += h3('Radius scale')
  body += radiusRows.length ? table(['DESIGN.md key', 'DESIGN.md', 'CSS variable', 'Code', ''], radiusRows) : p('All checked radius values match.')
  body += h3('Component radius claims')
  body += table(['DESIGN.md claim', 'Says', 'Class string in src/components/ui.tsx', ''], claimRows)
  body += h2('License')
  body += p(`The stylesheets, fonts and source excerpts under ${code('vendor/kirocrew/')} come from KiroCrew and are used under the Apache License 2.0. The license and NOTICE files are kept next to them.`)
  write('/about/', { title: 'Sources and checks', section: 'About', description: 'Where every value on this site comes from, and what is verified automatically.', body })
  writeFileSync(join(ROOT, 'build-report.json'), JSON.stringify({ commit: source.commitShort, pages: pages.length, themes: themes.length, components: comps.length, designMdChecks: { match: ok, differ: bad }, colorMismatches: rows.length, radiusMismatches: radiusRows.length }, null, 2))
}

/* ── assets ── */
mkdirSync(join(DIST, 'assets'), { recursive: true })
cpSync(join(ROOT, 'public/site.js'), join(DIST, 'assets/site.js'))
cpSync(join(ROOT, 'public/favicon.svg'), join(DIST, 'assets/favicon.svg'))
cpSync(join(W, 'src/assets/fonts/space-grotesk'), join(DIST, 'assets/fonts/space-grotesk'), { recursive: true })
cpSync(join(W, 'src/assets/fonts/jetbrains-mono'), join(DIST, 'assets/fonts/jetbrains-mono'), { recursive: true })
cpSync(join(V, 'LICENSE'), join(DIST, 'LICENSE.txt'))
writeFileSync(join(DIST, 'search-index.json'), JSON.stringify(search))
writeFileSync(join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://kirocrew.bakikaradeniz.com/sitemap.xml\n')
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>https://kirocrew.bakikaradeniz.com${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(DIST, '404.html'), renderPage({ url: '/404', title: 'Page not found', description: 'This page does not exist.', body: p('<a class="underline text-[var(--minor-link)]" href="/">Back to the overview</a>'), nav, themes, toc: false }))

/* ── stylesheet ── */
const tailwind = join(ROOT, 'node_modules/.bin/tailwindcss')
execFileSync(tailwind, ['-i', join(ROOT, 'src/site.css'), '-o', join(DIST, 'assets/site.css'), '--minify'], { stdio: 'inherit' })
let css = readFileSync(join(DIST, 'assets/site.css'), 'utf8')
css = css.replace(/url\((['"]?)(?:\.\.?\/)+assets\/fonts\//g, "url($1/assets/fonts/")
writeFileSync(join(DIST, 'assets/site.css'), css)
console.log(`built ${pages.length} pages, ${themes.length} themes, ${comps.length} components`)
