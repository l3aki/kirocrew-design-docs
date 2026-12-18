import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { esc, blob } from './layout.mjs'
import { h2, h3, p, code, note, table } from './ui.mjs'
import { ROOT, exportsOf, lineOf, sourceExists } from './extract.mjs'

const DIR = join(ROOT, 'content', 'components')
export const CATEGORIES = ['Buttons', 'Forms', 'Cards and headers', 'Feedback', 'Overlays', 'Navigation and data', 'Settings', 'Shell']

const unent = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&')

export function loadComponents() {
  if (!existsSync(DIR)) return []
  const out = []
  for (const slug of readdirSync(DIR).sort()) {
    const mp = join(DIR, slug, 'meta.json')
    if (!existsSync(mp)) continue
    const meta = JSON.parse(readFileSync(mp, 'utf8'))
    const sp = join(DIR, slug, 'specimen.html')
    const html = existsSync(sp) ? readFileSync(sp, 'utf8') : ''
    const figures = [...html.matchAll(/<figure\s+([^>]*)>([\s\S]*?)<\/figure>/g)].map((m) => ({
      label: unent(m[1].match(/data-label="([^"]*)"/)?.[1] ?? ''),
      note: unent(m[1].match(/data-note="([^"]*)"/)?.[1] ?? ''),
      contain: /data-frame="contain"/.test(m[1]),
      html: m[2].trim(),
    }))
    out.push({ ...meta, figures })
  }
  return out.sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name))
}

/** Classes that apply under a state: hover:, focus-visible:, disabled:, aria-*:, data-*:, group-*: ... */
export function stateClasses(figures) {
  const set = new Map()
  for (const f of figures) {
    for (const m of f.html.matchAll(/class="([^"]*)"/g)) {
      for (const c of m[1].split(/\s+/).filter(Boolean)) {
        const v = c.match(/^((?:[a-z-]+|\[[^\]]+\]|group-[a-z-]+|peer-[a-z-]+)(?:\/[a-z]+)?):/i)
        if (!v) continue
        if (/^(md|lg|xl|2xl|sm)$/.test(v[1])) continue
        if (!set.has(v[1])) set.set(v[1], new Set())
        set.get(v[1]).add(c)
      }
    }
  }
  return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0]))
}

export function componentIndex(comps) {
  let body = p(`${comps.length} documented components, each rendered with the app's own CSS and checked class by class against the source. Every entry names the file it comes from.`)
  for (const cat of CATEGORIES) {
    const list = comps.filter((c) => c.category === cat)
    if (!list.length) continue
    body += h2(cat)
    body += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">` +
      list
        .map(
          (c) => `<a href="/components/${c.slug}/" class="rounded-lg border border-border bg-card p-3 no-underline hover:border-border-strong flex flex-col gap-1.5">
  <span class="text-[14px] font-bold text-text-strong">${esc(c.name)}</span>
  <span class="text-[13px] leading-5 text-muted line-clamp-2">${esc(c.summary)}</span>
  <span class="font-mono text-[11px] text-muted mt-auto pt-1">${esc(c.sources[0])}</span>
</a>`,
        )
        .join('') + `</div>`
  }
  return body
}

export function componentPage(c, all) {
  const file = c.sources[0]
  const sym = c.symbol ? exportsOf(file).find((e) => e.name === c.symbol) : null
  const line = sym?.line ?? (c.symbol ? lineOf(file, c.symbol) : null)
  let body = ''
  body += `<div class="flex flex-wrap gap-x-6 gap-y-1 mb-6 text-[13px]">
  <div><span class="text-muted">Import</span> ${code(c.import || file)}</div>
  <div><span class="text-muted">Source</span> ${c.sources.filter((s) => s !== c.story).map((s, i) => `<a class="underline text-[var(--minor-link)]" href="${blob(s, i === 0 ? line : null)}">${esc(s)}${i === 0 && line ? ':' + line : ''}</a>`).join(', ')}</div>
  ${c.story ? `<div><span class="text-muted">Story</span> <a class="underline text-[var(--minor-link)]" href="${blob(c.story)}">${esc(c.story)}</a></div>` : ''}
</div>`

  if (c.figures.length) {
    body += h2('Examples')
    body += `<div class="flex flex-col gap-3 mb-4">` +
      c.figures
        .map(
          (f) => `<figure class="m-0"><div class="flex items-baseline gap-2 mb-1"><span class="text-[12px] font-medium text-text-strong">${esc(f.label)}</span>${f.note ? `<span class="text-[12px] text-muted">${esc(f.note)}</span>` : ''}</div>
<div class="relative rounded-lg border border-border bg-bg p-5 overflow-x-auto" ${f.contain ? 'style="transform:translateZ(0);min-height:260px"' : ''}>${f.html}</div></figure>`,
        )
        .join('') + `</div>`
    const raw = c.figures.map((f) => `<!-- ${f.label} -->\n${f.html}`).join('\n\n')
    body += `<details class="mb-4"><summary class="cursor-pointer text-[13px] text-muted hover:text-text">Markup (the DOM the component renders)</summary><pre class="mt-2 p-3 rounded-md bg-bg-accent border border-border overflow-x-auto font-mono text-[12px] leading-5"><code>${esc(raw)}</code></pre></details>`
  }

  if (c.props?.length) {
    body += h2('Props')
    body += table(['Prop', 'Type', 'Default', 'Description'], c.props.map((x) => [code(x.name), `<span class="font-mono text-[12px] break-words">${esc(x.type || '')}</span>`, x.default ? code(x.default) : '<span class="text-muted">none</span>', esc(x.description || '')]))
  }
  if (c.variants?.length) {
    body += h2('Variants')
    body += table(['Variant', 'Description'], c.variants.map((v) => [code(v.name), esc(v.description || '')]))
  }
  const st = stateClasses(c.figures)
  if (c.states?.length || st.length) {
    body += h2('States')
    if (c.states?.length) body += p(c.states.map((s) => code(s)).join(' '))
    if (st.length) {
      body += `<details class="mb-4"><summary class="cursor-pointer text-[13px] text-muted hover:text-text">Classes that apply under a state (${st.reduce((n, [, s]) => n + s.size, 0)})</summary><div class="mt-2">` +
        table(['Condition', 'Classes'], st.map(([k, s]) => [code(k + ':'), `<span class="font-mono text-[12px] break-words">${[...s].map(esc).join(' ')}</span>`])) +
        `</div></details>`
    }
    body += p('A static page cannot hover or focus. These states are listed from the classes in the source, not drawn.')
  }
  if (c.rules?.length) body += h2('Rules from the code') + `<ul class="mb-4 pl-5 list-disc flex flex-col gap-1.5 leading-6">${c.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
  if (c.accessibility?.length) body += h2('Accessibility') + `<ul class="mb-4 pl-5 list-disc flex flex-col gap-1.5 leading-6">${c.accessibility.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
  if (c.related?.length) {
    const rel = c.related.map((s) => all.find((x) => x.slug === s)).filter(Boolean)
    if (rel.length) body += h2('Related') + `<p class="mb-3">${rel.map((r) => `<a class="underline text-[var(--minor-link)] mr-3" href="/components/${r.slug}/">${esc(r.name)}</a>`).join('')}</p>`
  }
  return body
}
