import { svgToDocument } from '../src/file/svgImport.ts'
const s = '<svg width="10" height="10"><defs><linearGradient id="g"><stop offset="0" stop-color="#ff0000"/><stop offset="1" stop-color="#0000ff"/></linearGradient></defs><rect width="5" height="5" fill="url(#g)"/></svg>'
const r = svgToDocument(s)
console.log(r.ok, r.ok ? r.warnings : r)
console.log(r.ok ? r.document.root.children[0] : null)