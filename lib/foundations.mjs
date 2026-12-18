import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { esc, blob } from './layout.mjs'
import { h2, h3, p, code, note, table, liveSwatch, valueCell, fixedSwatch, card, contrast } from './ui.mjs'
import { md } from './md.mjs'
import { resolvePalette, rootTokens, colorGroup, isLiteralColor, W } from './extract.mjs'

const GROUP_ORDER = ['Surfaces', 'Text', 'Borders and focus', 'Accent', 'Status', 'Diff', 'JSON viewer', 'Terminal', 'Search highlight', 'Shadows', 'Other']

/** Tailwind utility names that read a token, from the @theme bridge (`--color-x: var(--x)`). */
function utilityMap(tw) {
  const m = {}
  for (const e of tw.entries) {
    const v = e.value.match(/^var\((--[\w-]+)\)$/)
    if (e.name.startsWith('--color-') && v) (m[v[1]] ||= []).push(e.name.slice('--color-'.length))
  }
  return m
}

/* ── Colors ──────────────────────────────────────────────────────────── */
export function colorsPage(ctx) {
  const L = resolvePalette('kiro-light').vars
  const D = resolvePalette('kiro-dark').vars
  const util = utilityMap(ctx.tw)
  const names = Object.keys(D).filter((k) => colorGroup(k) !== 'Other' && colorGroup(k) !== 'Shadows' && !k.startsWith('--ctx-'))
  const groups = {}
  for (const n of names) (groups[colorGroup(n)] ||= []).push(n)

  let body = note(`The swatches in the first column are painted from the live CSS variable, so they follow the theme and mode picked in the top bar. The Light and Dark columns show the <strong>Kiro</strong> theme, the default. Every theme defines the same set of tokens: see <a class="underline" href="/foundations/themes/">Themes</a>.`)
  body += p(`Components never write a hex. They use a token, through a Tailwind utility (<code class="font-mono text-[0.92em]">bg-card</code>, <code class="font-mono text-[0.92em]">text-muted</code>) or <code class="font-mono text-[0.92em]">var(--card)</code>. Source: ${code('src/styles/theme-palettes.css')}, ${code('src/styles/design-tokens.css')}, utility bridge in ${code('src/tailwind-theme.css')}.`)

  for (const g of GROUP_ORDER) {
    if (!groups[g]) continue
    const rows = groups[g].map((n) => [
      liveSwatch(n),
      `<span class="font-mono text-[12px] text-text-strong">${esc(n)}</span>`,
      (util[n] || []).map((u) => `<span class="font-mono text-[12px]">${esc(u)}</span>`).join('<br>') || '<span class="text-muted">none</span>',
      valueCell(L[n]),
      valueCell(D[n]),
    ])
    body += h2(g) + table(['Live', 'Token', 'Tailwind color name', 'Kiro Light', 'Kiro Dark'], rows)
  }

  // Derived tokens, computed from the palette and set by no theme.
  const derived = rootTokens().filter((t) => /color-mix|var\(/.test(t.value) && colorGroup(t.name) !== 'Other' && !t.name.startsWith('--ctx-') && !/^--(font|mono|script|radius)/.test(t.name))
  body += h2('Derived tokens')
  body += p('Computed from the palette with <code class="font-mono text-[0.92em]">color-mix()</code> in <code class="font-mono text-[0.92em]">design-tokens.css</code>. No theme sets them, so a theme pack cannot override them. They exist so text on a tinted fill keeps a readable contrast in every palette.')
  body += table(['Live', 'Token', 'Definition'], derived.map((t) => [liveSwatch(t.name), `<span class="font-mono text-[12px] text-text-strong">${esc(t.name)}</span>`, `<span class="font-mono text-[12px] break-all">${esc(t.value)}</span>`]))

  // Contrast of literal pairs.
  const pairs = [
    ['--text', '--bg'], ['--text-strong', '--bg'], ['--muted', '--bg'], ['--text', '--card'],
    ['--accent-fg', '--accent'], ['--accent', '--bg'], ['--ok', '--bg'], ['--warn', '--bg'], ['--danger', '--bg'], ['--info', '--bg'], ['--aim', '--bg'],
  ]
  const ratio = (V, a, b) => {
    const r = contrast(V[a] || '', V[b] || '')
    if (r === null) return '<span class="text-muted">n/a</span>'
    return `<span class="font-mono text-[12px]">${r.toFixed(2)}:1</span> <span class="text-[11px] ${r >= 4.5 ? 'text-ok-text' : r >= 3 ? 'text-warn-text' : 'text-danger-text'}">${r >= 4.5 ? 'AA text' : r >= 3 ? 'AA large / UI' : 'below 3:1'}</span>`
  }
  body += h2('Contrast of key pairs')
  body += p('Computed here from the Kiro palette values above (WCAG 2.x relative luminance). Pairs with a translucent value are skipped. Plain status hues on their own tint are not in this table: the app uses the derived <code class="font-mono text-[0.92em]">-text</code> tokens for that.')
  body += table(['Foreground on background', 'Kiro Light', 'Kiro Dark'], pairs.map(([a, b]) => [`<span class="font-mono text-[12px]">${a}</span> on <span class="font-mono text-[12px]">${b}</span>`, ratio(L, a, b), ratio(D, a, b)]))

  body += h2('Specification') + md(ctx.sections['Colors'], { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 })
  return body
}

/* ── Themes ──────────────────────────────────────────────────────────── */
const STRIP = ['--bg', '--card', '--text', '--accent', '--ok', '--warn', '--danger', '--info', '--aim']

export function themeStrip(vars) {
  return `<span class="flex h-6 rounded-md overflow-hidden border border-border-strong">${STRIP.map((k) => `<span class="flex-1" style="background:${esc(vars[k] || 'transparent')}"></span>`).join('')}</span>`
}

export function themesPage(ctx) {
  let body = p(`The app ships ${ctx.themes.length} themes. Each has a Dark and a Light palette, and a theme or mode change never touches a component. The default is <strong>Kiro</strong>. Press a button to apply a palette to this whole site.`)
  body += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">`
  for (const t of ctx.themes) {
    const dk = ctx.palettes[`${t.value}:dark`]
    const lt = ctx.palettes[`${t.value}:light`]
    body += `<div class="rounded-lg border border-border bg-card p-3 flex flex-col gap-2.5">
  <div class="flex items-baseline justify-between"><a href="/foundations/themes/${t.value}/" class="text-[14px] font-bold text-text-strong no-underline hover:underline">${esc(t.label)}</a><span class="font-mono text-[11px] text-muted">${esc(t.dataTheme('dark'))}</span></div>
  <div class="flex flex-col gap-1.5">
    <div class="flex items-center gap-2"><span class="w-9 text-[11px] text-muted">Dark</span><span class="flex-1">${themeStrip(dk)}</span></div>
    <div class="flex items-center gap-2"><span class="w-9 text-[11px] text-muted">Light</span><span class="flex-1">${themeStrip(lt)}</span></div>
  </div>
  <div class="flex gap-2">
    <button type="button" data-apply-theme="${t.value}" data-apply-mode="dark" class="flex-1 h-7 rounded-md text-[13px] border border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover">Apply dark</button>
    <button type="button" data-apply-theme="${t.value}" data-apply-mode="light" class="flex-1 h-7 rounded-md text-[13px] border border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover">Apply light</button>
  </div>
</div>`
  }
  body += `</div>`
  body += p(`Strip order: ${STRIP.map((s) => code(s)).join(', ')}.`)

  // Compare table: key tokens across all themes (dark).
  body += h2('Key tokens across themes')
  const cols = ['--bg', '--text', '--accent', '--ok', '--danger']
  for (const mode of ['dark', 'light']) {
    body += h3(mode === 'dark' ? 'Dark' : 'Light')
    body += table(
      ['Theme', ...cols],
      ctx.themes.map((t) => [esc(t.label), ...cols.map((c) => valueCell(ctx.palettes[`${t.value}:${mode}`][c]))]),
    )
  }
  body += h2('How a theme is applied')
  body += p(`The app writes two attributes on <code class="font-mono text-[0.92em]">&lt;html&gt;</code>: <code class="font-mono text-[0.92em]">data-theme</code> and <code class="font-mono text-[0.92em]">data-mode</code>. The attribute value is <code class="font-mono text-[0.92em]">&lt;theme&gt;-&lt;mode&gt;</code>, except for the default palette, which is just <code class="font-mono text-[0.92em]">dark</code> or <code class="font-mono text-[0.92em]">light</code> (<code class="font-mono text-[0.92em]">themeDataAttribute</code> in ${code('src/hooks/useTheme.tsx')}). This site does the same, so every swatch here is a real palette from <code class="font-mono text-[0.92em]">theme-palettes.css</code>.`)
  return body
}

export function themeDetail(ctx, t) {
  const D = ctx.palettes[`${t.value}:dark`]
  const L = ctx.palettes[`${t.value}:light`]
  const util = utilityMap(ctx.tw)
  const names = Object.keys(D).filter((k) => colorGroup(k) !== 'Other' && !k.startsWith('--ctx-'))
  const groups = {}
  for (const n of names) (groups[colorGroup(n)] ||= []).push(n)
  let body = `<div class="flex gap-2 mb-6">
  <button type="button" data-apply-theme="${t.value}" data-apply-mode="dark" class="h-7 px-3 rounded-md text-[13px] border border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover">Apply dark to this site</button>
  <button type="button" data-apply-theme="${t.value}" data-apply-mode="light" class="h-7 px-3 rounded-md text-[13px] border border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover">Apply light to this site</button></div>`
  body += p(`Attribute values: ${code(t.dataTheme('dark'))} and ${code(t.dataTheme('light'))}. All values below are resolved from ${code('design-tokens.css')} and ${code('theme-palettes.css')} in source order, the way the browser cascades them.`)
  for (const g of GROUP_ORDER) {
    if (!groups[g]) continue
    body += h2(g) + table(['Token', 'Dark', 'Light'], groups[g].map((n) => [`<span class="font-mono text-[12px] text-text-strong">${esc(n)}</span>`, valueCell(D[n]), valueCell(L[n])]))
  }
  return body
}

/* ── Typography ──────────────────────────────────────────────────────── */
export function typographyPage(ctx) {
  const css = readFileSync(join(W, 'src/styles/font-faces.css'), 'utf8')
  const fam = {}
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const f = m[1].match(/font-family:\s*'([^']+)'/)?.[1]
    const w = m[1].match(/font-weight:\s*([^;]+);/)?.[1]?.trim()
    const src = m[1].match(/url\('([^']+)'\)/)?.[1]
    if (f) (fam[f] ||= { weights: new Set(), files: [] }).files.push(src), w && fam[f].weights.add(w)
  }
  const t = ctx.front.typography
  let body = note('Type sizes and line heights come from the front matter of <code class="font-mono text-[0.92em]">DESIGN.md</code>, which describes the Tailwind classes the code uses. The specimens use the app\'s real font stack and render at the stated size.')
  body += h2('Type scale')
  body += `<div class="mb-5 rounded-lg border border-border bg-card divide-y divide-border">` +
    Object.entries(t)
      .map(([name, s]) => {
        const mono = /mono/i.test(s.fontFamily)
        const style = `font-family:${mono ? 'var(--mono)' : 'var(--font-body)'};font-size:${s.fontSize};line-height:${s.lineHeight};font-weight:${s.fontWeight}${s.letterSpacing ? `;letter-spacing:${s.letterSpacing}` : ''}`
        return `<div class="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6"><div class="sm:w-[190px] shrink-0"><div class="font-mono text-[12px] text-text-strong">${esc(name)}</div><div class="font-mono text-[11px] text-muted">${esc(s.fontSize)} / ${esc(s.lineHeight)} · ${esc(s.fontWeight)}${s.letterSpacing ? ' · ' + esc(s.letterSpacing) : ''}</div></div><div class="text-text-strong min-w-0" style="${esc(style)}">${mono ? 'const agent = await crew.run()' : 'Run the agents all day'}</div></div>`
      })
      .join('') + `</div>`
  body += h2('Font families')
  body += table(
    ['Family', 'Token', 'Weights', 'Font files'],
    Object.entries(fam)
      .filter(([f]) => /Space Grotesk|JetBrains Mono/.test(f))
      .map(([f, v]) => [esc(f), /Mono/.test(f) ? code('--mono') : code('--font-body'), [...v.weights].map(esc).join(', '), `${v.files.length} unicode-range subsets`]),
  )
  const stacks = ctx.root.filter((r) => r.name === '--font-body' || r.name === '--mono')
  body += p(`The stacks are single-sourced in ${code('design-tokens.css')}: a theme pack may replace either face, so a component never names a family.`)
  body += table(['Token', 'Value'], stacks.map((s) => [code(s.name), `<span class="font-mono text-[12px] break-all">${esc(s.value)}</span>`]))
  const txt = ctx.tw.entries.filter((e) => /^--text-/.test(e.name))
  body += h2('Tailwind text scale')
  body += p('The utility bridge pins line heights in rem so inheritance matches Tailwind v3. Components mostly use explicit pixel sizes such as <code class="font-mono text-[0.92em]">text-[13px]</code>; see the rules below.')
  body += table(['Variable', 'Value'], txt.map((e) => [code(e.name), `<span class="font-mono text-[12px]">${esc(e.value)}</span>`]))
  body += h2('Specification') + md(ctx.sections['Typography'], { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 })
  return body
}

/* ── Spacing and size ────────────────────────────────────────────────── */
export function spacingPage(ctx) {
  const sp = ctx.front.spacing
  const base = ctx.tw.entries.find((e) => e.name === '--spacing')
  const bps = ctx.tw.entries.filter((e) => e.name.startsWith('--breakpoint-'))
  let body = p(`Tailwind's spacing unit is pinned to ${code(base.value)} (${code('--spacing')} in ${code('src/tailwind-theme.css')}), so ${code('p-2.5')} is always 10px at every text size. Type stays in rem and scales with the content text size; geometry does not.`)
  body += h2('Spacing scale')
  body += `<div class="mb-5 rounded-lg border border-border bg-card divide-y divide-border">` +
    Object.entries(sp)
      .map(([n, v]) => `<div class="px-4 py-2.5 flex items-center gap-4"><span class="w-12 font-mono text-[12px] text-text-strong">${esc(n)}</span><span class="w-14 font-mono text-[12px] text-muted">${esc(v)}</span><span class="h-3 rounded-sm bg-accent" style="width:${esc(v)}"></span></div>`)
      .join('') + `</div>`
  body += h2('Breakpoints')
  body += table(['Variable', 'Value'], bps.map((b) => [code(b.name), `<span class="font-mono text-[12px]">${esc(b.value)}</span>`]))
  body += p('Breakpoints are the only lengths CSS and JavaScript must agree on, so they are px and are read the same way by both.')
  body += h2('Specification') + md(ctx.sections['Layout'].split('### Page layout')[0].replace(/### Shell geometry[\s\S]*?(?=### Spacing)/, ''), { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 })
  return body
}

/* ── Radius and elevation ────────────────────────────────────────────── */
export function radiusPage(ctx) {
  const r = ctx.front.rounded
  const radii = ctx.tw.entries.filter((e) => /^--radius/.test(e.name))
  const tokens = ctx.root.filter((e) => /^--radius-/.test(e.name))
  let body = h2('Radius scale')
  body += `<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">` +
    Object.entries(r)
      .map(([n, v]) => `<div class="flex flex-col items-start gap-2"><div class="size-16 bg-bg-hover border border-border-strong" style="border-radius:${esc(v)}"></div><div class="font-mono text-[12px]"><span class="text-text-strong">${esc(n)}</span> <span class="text-muted">${esc(v)}</span></div></div>`)
      .join('') + `</div>`
  body += h2('Radius tokens in code')
  body += table(['Variable', 'Value', 'Where'], [
    ...tokens.map((t) => [code(t.name), `<span class="font-mono text-[12px]">${esc(t.value)}</span>`, code(t.file)]),
    ...radii.filter((e) => e.name === '--radius').map((e) => [code(e.name), `<span class="font-mono text-[12px]">${esc(e.value)}</span>`, code('tailwind-theme.css')]),
  ])
  body += h2('Shadows')
  const sh = ['--shadow-sm', '--shadow-md', '--shadow-lg', '--shadow-float']
  body += `<div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-3">` +
    sh.map((s) => `<div class="flex flex-col gap-2"><div class="h-16 rounded-lg bg-card border border-border" style="box-shadow:var(${s})"></div><div class="font-mono text-[12px] text-text-strong">${s}</div></div>`).join('') + `</div>`
  const L = resolvePalette('kiro-light').vars
  const D = resolvePalette('kiro-dark').vars
  body += table(['Token', 'Kiro Light', 'Kiro Dark'], ['--shadow-sm', '--shadow-md', '--shadow-lg'].map((s) => [code(s), valueCell(L[s]), valueCell(D[s])]))
  body += p(`${code('--shadow-float')} is set in ${code('design-tokens.css')} for floating layers over the chat; in light mode it equals ${code('--shadow-lg')}.`)
  body += h2('Specification') + md(ctx.sections['Elevation & Depth'], { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 }) + md(ctx.sections['Shapes'], { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 })
  return body
}

/* ── Motion ──────────────────────────────────────────────────────────── */
export function motionPage(ctx) {
  const anims = ctx.tw.entries.filter((e) => e.name.startsWith('--animate-'))
  const seen = new Set()
  const uniq = anims.filter((a) => (seen.has(a.name) ? false : seen.add(a.name)))
  const infinite = (v) => /infinite/.test(v)
  let body = p(`Animations are declared once in ${code('src/tailwind-theme.css')} as ${code('--animate-*')} and used through the matching ${code('animate-*')} utility. The base layer cuts every animation to near zero under ${code('prefers-reduced-motion')} (${code('src/index.css')}). Press Replay to run an entrance again.`)
  body += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">` +
    uniq
      .map((a) => {
        const name = a.name.replace('--animate-', '')
        const inf = infinite(a.value)
        return `<div class="rounded-lg border border-border bg-card p-3 flex items-center gap-3">
  <div class="size-14 shrink-0 flex items-center justify-center overflow-hidden rounded-md bg-bg-accent"><div data-anim-target class="size-6 rounded-md bg-accent animate-${name}"></div></div>
  <div class="min-w-0"><div class="font-mono text-[12px] text-text-strong">animate-${esc(name)}</div><div class="font-mono text-[11px] text-muted break-words">${esc(a.value)}</div></div>
  ${inf ? '' : `<button type="button" data-replay="animate-${name}" class="ml-auto h-7 px-2.5 rounded-md text-[13px] border border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover shrink-0">Replay</button>`}
</div>`
      })
      .join('') + `</div>`
  body += h2('Keyframes')
  body += table(['Name', 'Definition'], Object.entries(ctx.tw.keyframes).map(([k, v]) => [code(k), `<span class="font-mono text-[12px] break-all">${esc(v)}</span>`]))
  const rule = ctx.sections["Do's and Don'ts"].match(/- \*\*Animate with Framer Motion\.\*\*[\s\S]*?(?=\n- \*\*Use `<Clickable>`)/)
  if (rule) body += h2('Rules from the guidelines') + md(rule[0], { from: 'DESIGN.md', docSlugs: ctx.docSlugs, level: 3 })
  return body
}
