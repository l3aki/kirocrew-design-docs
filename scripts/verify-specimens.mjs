// Fails when a specimen uses a CSS class that is not in the vendored KiroCrew source.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, W } from '../lib/extract.mjs'

const dir = join(ROOT, 'content', 'components')
const vendorCss = ['src/index.css', 'src/tailwind-theme.css', ...readdirSync(join(W, 'src/styles')).map((f) => `src/styles/${f}`)]
const WORD = /[A-Za-z0-9_\-.:\[\]\/%&@()#,>*!]/
function hasToken(text, tok) {
  let i = text.indexOf(tok)
  while (i >= 0) {
    const a = text[i - 1]
    const b = text[i + tok.length]
    if ((a === undefined || a === '.' || !/[A-Za-z0-9_\-.:\[\]\/%@]/.test(a)) && (b === undefined || !/[A-Za-z0-9_\-.:\[\]\/%@]/.test(b))) return true
    i = text.indexOf(tok, i + 1)
  }
  return false
}

let bad = 0
let count = 0
for (const slug of existsSync(dir) ? readdirSync(dir) : []) {
  const metaP = join(dir, slug, 'meta.json')
  const specP = join(dir, slug, 'specimen.html')
  if (!existsSync(metaP)) continue
  count++
  const meta = JSON.parse(readFileSync(metaP, 'utf8'))
  const problems = []
  for (const k of ['name', 'slug', 'category', 'sources', 'summary']) if (!meta[k]) problems.push(`meta.json: missing "${k}"`)
  if (meta.slug !== slug) problems.push(`meta.json: slug "${meta.slug}" differs from folder "${slug}"`)
  let corpus = ''
  for (const f of [...(meta.sources || []), ...vendorCss]) {
    if (!existsSync(join(W, f))) { problems.push(`missing source file ${f}`); continue }
    corpus += '\n' + readFileSync(join(W, f), 'utf8')
  }
  if (existsSync(specP)) {
    const html = readFileSync(specP, 'utf8')
    if (!/<figure[^>]*data-label=/.test(html)) problems.push('specimen.html: no <figure data-label>')
    for (const m of html.matchAll(/class="([^"]*)"/g)) {
      for (const c of m[1].split(/\s+/).filter(Boolean)) {
        if (!hasToken(corpus, c)) problems.push(`class not found in source: ${c}`)
      }
    }
  } else problems.push('specimen.html missing')
  if (problems.length) {
    bad += problems.length
    console.error(`✗ ${slug}`)
    for (const p of [...new Set(problems)]) console.error(`    ${p}`)
  }
}
console.log(`${count} component entries checked, ${bad} problems`)
process.exit(bad ? 1 : 0)
