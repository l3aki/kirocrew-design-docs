// Reads the vendored KiroCrew source and returns plain data for the site.
// Nothing in here is typed by hand: every value comes from a vendored file.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const V = join(ROOT, 'vendor', 'kirocrew')
export const W = join(V, 'website')
const read = (rel) => readFileSync(join(W, rel), 'utf8')

export const source = JSON.parse(readFileSync(join(V, 'SOURCE.json'), 'utf8'))

/* ── CSS ─────────────────────────────────────────────────────────────── */

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** Top-level `selector { body }` rules, in source order. At-rules are skipped. */
export function parseRules(css) {
  const src = stripComments(css)
  const rules = []
  let i = 0
  while (i < src.length) {
    const open = src.indexOf('{', i)
    if (open < 0) break
    const head = src.slice(i, open).trim()
    let depth = 1
    let j = open + 1
    while (j < src.length && depth > 0) {
      if (src[j] === '{') depth++
      else if (src[j] === '}') depth--
      j++
    }
    const body = src.slice(open + 1, j - 1)
    i = j
    if (head.startsWith('@')) continue
    rules.push({ selectors: splitTop(head, ','), body })
  }
  return rules
}

function splitTop(s, sep) {
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === sep && depth === 0) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

export function parseDecls(body) {
  const out = {}
  for (const d of splitTop(body, ';')) {
    const k = d.indexOf(':')
    if (k < 0) continue
    const name = d.slice(0, k).trim()
    if (!name.startsWith('--')) continue
    out[name] = d.slice(k + 1).trim()
  }
  return out
}

/* ── Themes ──────────────────────────────────────────────────────────── */

export function loadThemes() {
  const src = read('src/hooks/useTheme.tsx')
  const labels = JSON.parse(readFileSync(join(V, 'theme-labels.json'), 'utf8'))
  const keyMap = {}
  for (const m of src.matchAll(/'?([\w-]+)'?:\s*'hooks\.theme\.(\w+)'/g)) keyMap[m[1]] = m[2]
  const start = src.indexOf('= [', src.indexOf('export const THEMES'))
  const block = src.slice(start, src.indexOf('\n]', start))
  const themes = []
  for (const m of block.matchAll(/\{\s*value:\s*'([\w-]+)',\s*label:\s*'([^']*)'\s*\}/g)) {
    let label = m[2]
    if (keyMap[m[1]] && labels[keyMap[m[1]]]) label = labels[keyMap[m[1]]]
    label = label.replace(/^[^\p{L}\p{N}]+/u, '').trim() // the app prefixes an emoji; the docs show the name
    themes.push({ value: m[1], label, dataTheme: (mode) => (m[1] === 'emerald' ? mode : `${m[1]}-${mode}`) })
  }
  return themes
}

const BASE_FILES = ['src/styles/design-tokens.css', 'src/styles/theme-palettes.css']

/** Resolved custom properties for one `data-theme` attribute value, cascaded in source order. */
export function resolvePalette(attr) {
  const mode = attr === 'light' || attr.endsWith('-light') ? 'light' : 'dark'
  const vars = {}
  const origin = {}
  for (const f of BASE_FILES) {
    for (const rule of parseRules(read(f))) {
      const hit = rule.selectors.some((s) => s === ':root' || s === `[data-theme="${attr}"]` || (s === '[data-mode="light"]' && mode === 'light'))
      if (!hit) continue
      const d = parseDecls(rule.body)
      for (const [k, v] of Object.entries(d)) { vars[k] = v; origin[k] = f.split('/').pop() }
    }
  }
  return { vars, origin, mode }
}

/** Plain colour value (hex / rgb / hsl) or null when the value is derived (color-mix, var, gradient). */
export function isLiteralColor(v) {
  return /^(#[0-9a-f]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/i.test(v.trim())
}

export function colorGroup(name) {
  const n = name.slice(2)
  if (/^(bg|card|panel|chrome)(-|$)/.test(n) && !/^card-fg$/.test(n)) return 'Surfaces'
  if (/^(text|muted|card-fg)/.test(n)) return 'Text'
  if (/^(border|ring)/.test(n)) return 'Borders and focus'
  if (/^accent/.test(n)) return 'Accent'
  if (/^(ok|warn|danger|info|aim|clarify)(-|$)/.test(n)) return 'Status'
  if (/^diff-/.test(n)) return 'Diff'
  if (/^json-/.test(n)) return 'JSON viewer'
  if (/^term-/.test(n)) return 'Terminal'
  if (/^shadow/.test(n)) return 'Shadows'
  if (/^search-/.test(n)) return 'Search highlight'
  return 'Other'
}

/** Which variables the Kiro Dark palette defines that are colours (what a theme pack must supply). */
export function paletteTokens(attr = 'kiro-dark') {
  const { vars } = resolvePalette(attr)
  return Object.keys(vars).filter((k) => colorGroup(k) !== 'Other' && !k.startsWith('--ctx-'))
}

/** Variables declared on :root (outside any theme): shared tokens and derived colours. */
export function rootTokens() {
  const out = []
  for (const f of BASE_FILES) {
    const rules = parseRules(read(f))
    for (const rule of rules) {
      if (rule.selectors.length === 1 && rule.selectors[0] === ':root') {
        for (const [k, v] of Object.entries(parseDecls(rule.body))) out.push({ name: k, value: v, file: f.split('/').pop() })
      }
    }
  }
  return out
}

/* ── Tailwind bridge ─────────────────────────────────────────────────── */

export function tailwindTheme() {
  const css = read('src/tailwind-theme.css')
  const entries = []
  const re = /@theme[^{]*\{/g
  let m
  while ((m = re.exec(css))) {
    let depth = 1
    let j = m.index + m[0].length
    while (j < css.length && depth > 0) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++ }
    const body = css.slice(m.index + m[0].length, j - 1)
    const inline = /inline/.test(m[0])
    const clean = body.replace(/@keyframes[\s\S]*?\}\s*\}|@keyframes[^{]*\{[^{}]*\}/g, '')
    for (const d of splitTop(stripComments(clean), ';')) {
      const k = d.indexOf(':')
      if (k < 0) continue
      const name = d.slice(0, k).trim()
      if (!name.startsWith('--')) continue
      entries.push({ name, value: d.slice(k + 1).trim(), inline })
    }
  }
  const keyframes = {}
  for (const k of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) keyframes[k[1]] = k[2].trim().replace(/\s+/g, ' ')
  return { entries, keyframes }
}

/* ── DESIGN.md ───────────────────────────────────────────────────────── */

export function designMd() {
  const raw = read('DESIGN.md')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const front = YAML.parse(m[1])
  const body = m[2]
  const sections = {}
  let cur = null
  for (const line of body.split('\n')) {
    const h = line.match(/^## (.+)$/)
    if (h) { cur = h[1].trim(); sections[cur] = []; continue }
    if (cur) sections[cur].push(line)
  }
  for (const k of Object.keys(sections)) sections[k] = sections[k].join('\n').trim()
  return { front, body, sections }
}

export function repoDocs() {
  const dir = join(W, 'docs')
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ file: f, slug: f.replace(/\.md$/, ''), text: readFileSync(join(dir, f), 'utf8') }))
}

/* ── Components ──────────────────────────────────────────────────────── */

/** Exports of one source file with line number and the JSDoc block directly above. */
export function exportsOf(rel) {
  const p = join(W, rel)
  if (!existsSync(p)) return []
  const lines = readFileSync(p, 'utf8').split('\n')
  const out = []
  lines.forEach((line, i) => {
    const m = line.match(/^export\s+(?:default\s+)?(?:declare\s+)?(const|function|interface|type|class)\s+(\w+)/)
    if (!m) return
    // Walk upward over the JSDoc / comment block that precedes the export.
    let a = i - 1
    while (a >= 0 && lines[a].trim() === '') a--
    let doc = []
    if (a >= 0 && /\*\/\s*$/.test(lines[a])) {
      let b = a
      while (b >= 0 && !/\/\*/.test(lines[b])) b--
      doc = lines.slice(b, a + 1)
    }
    const docText = doc.join('\n').replace(/^\s*\/\*\*?|\*\/\s*$/g, '').split('\n').map((l) => l.replace(/^\s*\* ?/, '')).join('\n').trim()
    out.push({ kind: m[1], name: m[2], line: i + 1, file: rel, doc: docText, signature: line.trim().slice(0, 300) })
  })
  return out
}

export function lineOf(rel, needle) {
  const lines = readFileSync(join(W, rel), 'utf8').split('\n')
  const i = lines.findIndex((l) => l.includes(needle))
  return i < 0 ? null : i + 1
}

export const sourceText = (rel) => read(rel)
export const sourceExists = (rel) => existsSync(join(W, rel))
