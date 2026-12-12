// Regenerates the website screenshots from the real app: `npm run build` first, then
// `node scripts/site/shots.mjs`. Each shot starts a fresh profile, composes one demo document through
// the debug bridge, and captures the window. Nothing here ships in the app.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const electron = createRequire(import.meta.url)('electron')
const out = (name) => new URL(`../../site/${name}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

const compose = `
const d = window.__vectrDebug
const { documentStore, createRect, createEllipse, createText, runEditorAction } = d
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const root = documentStore.getState().document.root
const backdrop = createRect('Backdrop', 0, 0, 1200, 800, '#F3EEE8')
const card = createRect('Card', 260, 170, 680, 460, '#A94A4A', 36)
const badge = createEllipse('Badge', 310, 220, 64, 64, '#F3EEE8')
const dot = createEllipse('Badge dot', 332, 242, 20, 20, '#1B1B1F')
const title = createText('Title', 310, 330, 'Draw the idea.\\nShip the component.', { fontSize: 56, fill: '#F3EEE8', lineHeight: 68 })
const underline = createRect('Underline', 310, 490, 180, 8, '#E07C7B', 4)
const caption = createText('Caption', 310, 530, 'One layer tree, from artboard to component.', { fontSize: 22, fill: '#F3EEE8' })
documentStore.dispatch({ type: 'insertNodes', parentId: root.id, index: 0, nodes: [backdrop, card, badge, dot, title, underline, caption] }, 'site shot')
documentStore.setSelection([card.id])
await wait(400)
`

const shots = [
  ['screenshot.png', `(async () => {${compose} return 'ok'})()`],
  ['screenshot-compiler.png', `(async () => {${compose} runEditorAction('file.previewReact'); await wait(900); return 'ok'})()`],
]

const dir = mkdtempSync(join(tmpdir(), 'vectr-shots-'))
for (const [file, script] of shots) {
  const exec = join(dir, `${file}.js`)
  writeFileSync(exec, script)
  const run = spawnSync(electron, ['.', `--screenshot=${out(file)}`, `--exec=${exec}`], { stdio: 'inherit' })
  if (run.status !== 0) process.exit(run.status ?? 1)
}
