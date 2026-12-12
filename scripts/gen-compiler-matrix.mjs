// Renders the React compiler support matrix (src/file/reactMatrix.ts) into docs/COMPILER.md.
import { readFileSync, writeFileSync } from 'node:fs'
import { renderMatrixTable } from '../src/file/reactMatrix.ts'

const path = new URL('../docs/COMPILER.md', import.meta.url)
const doc = readFileSync(path, 'utf8')
const match = /(<!-- matrix:start -->\r?\n)[\s\S]*?(\r?\n<!-- matrix:end -->)/.exec(doc)
if (match === null) throw new Error('docs/COMPILER.md has no matrix markers')
writeFileSync(path, doc.replace(match[0], `${match[1]}${renderMatrixTable()}${match[2]}`))
console.log('docs/COMPILER.md matrix updated')
