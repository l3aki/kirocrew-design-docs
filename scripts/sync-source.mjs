// Copies the design source files this site documents from a KiroCrew checkout
// into vendor/kirocrew/. The site is generated from these copies, never from
// hand-typed values. Run: node scripts/sync-source.mjs [path-to-KiroCrew-repo]
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repo = resolve(process.argv[2] || process.env.KIROCREW_REPO || `${process.env.HOME}/Desktop/Dev/kirocrew/KiroCrew`)
const web = join(repo, 'website')
if (!existsSync(join(web, 'src'))) throw new Error(`Not a KiroCrew checkout: ${repo}`)

const out = join(root, 'vendor', 'kirocrew')
rmSync(out, { recursive: true, force: true })

const files = [
  'DESIGN.md',
  'src/index.css',
  'src/tailwind-theme.css',
  'src/tailwind-adopted-app-classes.css',
  'src/hooks/useTheme.tsx',
  'src/kirocrew-ui/index.ts',
  'src/kirocrew-ui/Select.tsx',
  'src/components/ui.tsx',
  'src/components/InfoTip.tsx',
  'src/components/SegmentedControl.tsx',
  'src/components/Modal.tsx',
  'src/components/ErrorNotice.tsx',
  'src/components/Clickable.tsx',
  'src/components/settings.tsx',
  'src/components/Glass.tsx',
  'src/components/listShell.ts',
  'src/components/ChatInput.tsx',
  'src/shell/nav/navRow.tsx',
  'src/pages/chat-sidebar/SessionRow.tsx',
]
const dirs = [
  ['docs', (f) => f.endsWith('.md')],
  ['src/styles', (f) => f.endsWith('.css')],
  ['src/stories', (f) => /\.stories\.tsx$/.test(f)],
  ['src/components/ui', (f) => /\.tsx?$/.test(f) && !/\.(test|cov\d+\.test)\.tsx?$/.test(f)],
  ['src/assets/fonts/space-grotesk', () => true],
  ['src/assets/fonts/jetbrains-mono', () => true],
]

const copied = []
const copy = (rel) => {
  const from = join(web, rel)
  if (!existsSync(from)) { console.warn('missing', rel); return }
  const to = join(out, 'website', rel)
  mkdirSync(dirname(to), { recursive: true })
  cpSync(from, to)
  copied.push(rel)
}
files.forEach(copy)
for (const [d, ok] of dirs) {
  for (const f of readdirSync(join(web, d))) {
    if (statSync(join(web, d, f)).isFile() && ok(f)) copy(`${d}/${f}`)
  }
}
for (const f of ['LICENSE', 'NOTICE']) {
  cpSync(join(repo, f), join(out, f))
}

// The Tailwind entry scans this site's generated HTML instead of the app's src/.
const idx = join(out, 'website/src/index.css')
import('node:fs').then(({ readFileSync }) => {
  let css = readFileSync(idx, 'utf8')
  css = css
    .replace('@source "../index.html";', '@source "../../../../dist/**/*.html";')
    .replace('@source "../src/**/*.{ts,tsx}";\n', '')
    .replace('tw-animate-css', 'tw-animate-css')
  writeFileSync(idx, css)
})

// Theme names that the app resolves through its English catalog (hooks.theme.*).
import('node:fs').then(({ readFileSync }) => {
  const en = JSON.parse(readFileSync(join(web, 'src/i18n/locales/en.manual.json'), 'utf8'))
  writeFileSync(join(out, 'theme-labels.json'), JSON.stringify(en.hooks.theme, null, 2))
})

const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' }).trim()
const dirty = git('status', '--short', '--', 'website').split('\n').filter(Boolean)
writeFileSync(
  join(out, 'SOURCE.json'),
  JSON.stringify(
    {
      repository: 'https://github.com/kirodotdev/KiroCrew',
      commit: git('rev-parse', 'HEAD'),
      commitShort: git('rev-parse', '--short', 'HEAD'),
      commitSubject: git('log', '-1', '--format=%s'),
      commitDate: git('log', '-1', '--format=%cI'),
      syncedAt: new Date().toISOString(),
      uncommittedInWebsite: dirty,
      files: copied.sort(),
    },
    null,
    2,
  ),
)
console.log(`synced ${copied.length} files from ${repo}`)
