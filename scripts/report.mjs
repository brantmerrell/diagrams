// `bun run report` — size of the D2 source in this repo: lines, nodes, edges.
//
// This is a static parse of the .d2 text, not compiler output. It walks every
// .d2 file the tag indexer walks (same exclusions, symlinks followed), then for
// each file reports:
//   lines     every line in the file
//   nonblank  lines with anything other than whitespace
//   layers    distinct boards (children of layers:/scenarios:/steps:)
//   nodes     distinct node identities per board (intermediate path segments
//             of a.b.c count as nodes; reserved keys like label/style don't)
//   edges     arrow operators in statements (a -> b -> c counts 2)
// Comments, quoted strings and |block| strings are masked before parsing, and
// classes:/vars:/imports: blocks are skipped. Spread imports (...@"x") aren't
// followed, so a diagram's nodes from other files aren't counted here.
// Nodes are counted per file and summed, so a node shared by two files counts twice.

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { walkD2Files, walkFiles } from './lib/tags.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Keys that configure a node rather than declare one.
export const RESERVED = new Set([
  'label', 'shape', 'style', 'class', 'icon', 'tooltip', 'link', 'near', 'direction',
  'width', 'height', 'constraint', 'desc', 'source-arrowhead', 'target-arrowhead',
  'font', 'font-size', 'font-color', 'opacity', 'stroke', 'fill', 'stroke-width',
  'stroke-dash', 'border-radius', 'shadow', '3d', 'multiple', 'animated',
  'double-border', 'bold', 'italic', 'underline', 'label-position', 'icon-position',
  'grid-rows', 'grid-columns', 'grid-gap', 'vertical-gap', 'horizontal-gap',
  'text-transform', 'fill-pattern', 'root',
])
const BOARD_CONTAINERS = new Set(['layers', 'scenarios', 'steps'])
const SKIP_KEYS = new Set(['classes', 'vars', 'imports'])
const ARROW = /<->|->|<-|--/

// Replace comment text, quoted-string contents and block-string bodies with
// filler of the same length (newlines kept), so later parsing sees only syntax.
export function mask(src) {
  let out = ''
  let i = 0
  let inBlock = false
  while (i < src.length) {
    const c = src[i]
    if (inBlock) {
      if (c === '|') { inBlock = false; out += c } else out += c === '\n' ? '\n' : ' '
      i++
      continue
    }
    if (c === '#') {
      while (i < src.length && src[i] !== '\n') { out += ' '; i++ }
      continue
    }
    if (c === '"' || c === "'") {
      out += c
      i++
      while (i < src.length && src[i] !== c && src[i] !== '\n') {
        if (src[i] === '\\' && i + 1 < src.length) { out += '__'; i += 2; continue }
        out += '_'
        i++
      }
      if (i < src.length && src[i] === c) { out += c; i++ }
      continue
    }
    if (c === '|' && /:\s*\w*\s*$/.test(out.split('\n').pop())) {
      inBlock = true
      out += c
      i++
      continue
    }
    out += c
    i++
  }
  return out
}

export function analyze(src) {
  const masked = mask(src)
  const stack = [] // { kind: 'board'|'board-container'|'node'|'skip'|'edge', key }
  const nodes = new Set()
  const boards = new Set()
  let edges = 0

  const scopeKeys = () => stack.filter(e => e.kind === 'node').map(e => e.key)
  const boardId = () => stack.filter(e => e.kind === 'board').map(e => e.key).join('/')
  const inSkip = () => stack.some(e => e.kind === 'skip' || e.kind === 'edge')
  const addNode = (segments, scope) => {
    // a.b.c declares a, a.b and a.b.c
    for (let k = 1; k <= segments.length; k++) {
      nodes.add(`${boardId()}::${[...scope, ...segments.slice(0, k)].join('.')}`)
    }
  }

  for (const line of masked.split('\n')) {
    const colon = line.search(/[:{}]/)
    const head = (colon === -1 ? line : line.slice(0, colon)).trim()
    const opens = line.includes('{') && (colon === -1 || line[colon] !== '}')
    let pending = null

    // A bare `|` line closes a block string; it has no key to classify.
    if (head && /\w/.test(head) && !head.startsWith('...') && !inSkip()) {
      const parent = stack[stack.length - 1]
      if (ARROW.test(head)) {
        const ends = head.split(/<->|->|<-|--/).map(s => s.trim()).filter(Boolean)
        edges += ends.length - 1
        for (const end of ends) addNode(end.split('.').map(s => s.trim()), scopeKeys())
        if (opens) pending = { kind: 'edge', key: head }
      } else {
        const segs = head.split('.').map(s => s.trim())
        const cut = segs.findIndex(s => RESERVED.has(s))
        if (cut !== 0) {
          const path = cut === -1 ? segs : segs.slice(0, cut)
          const first = path[0]
          if (opens && BOARD_CONTAINERS.has(first) && path.length === 1) {
            pending = { kind: 'board-container', key: first }
          } else if (opens && SKIP_KEYS.has(first)) {
            pending = { kind: 'skip', key: first }
          } else if (opens && parent && parent.kind === 'board-container') {
            boards.add(`${boardId()}/${path.join('.')}`.replace(/^\//, ''))
            pending = { kind: 'board', key: path.join('.') }
          } else if (BOARD_CONTAINERS.has(first) || SKIP_KEYS.has(first)) {
            // a bare `layers.x: value` — treat as no-op, not a node
          } else {
            addNode(path, scopeKeys())
            if (opens) pending = { kind: 'node', key: path.join('.') }
          }
        }
      }
    }

    // Walk the braces in order; the first `{` on a line takes the pending kind.
    let first = true
    for (const ch of line) {
      if (ch === '{') {
        if (first && pending) stack.push(pending)
        else stack.push({ kind: 'skip', key: '' })
        first = false
      } else if (ch === '}') {
        stack.pop()
      }
    }
  }

  return { nodes: nodes.size, edges, layers: boards.size }
}

function main() {
const content = path.join(root, 'content')
const files = [...walkD2Files(content)].sort()
const perGroup = new Map()
let totals = { files: 0, lines: 0, nonblank: 0, layers: 0, nodes: 0, edges: 0 }
const perFile = []

for (const abs of files) {
  const src = fs.readFileSync(abs, 'utf-8')
  // Match `wc -l`: a trailing newline ends the last line, it doesn't start another.
  const lines = src.endsWith('\n') ? src.slice(0, -1).split('\n') : src.split('\n')
  const nonblank = lines.filter(l => l.trim() !== '').length
  const { nodes, edges, layers } = analyze(src)
  const rel = path.relative(content, abs)
  const top = rel.includes(path.sep) ? rel.split(path.sep)[0] : '(root)'
  const row = { files: 1, lines: lines.length, nonblank, layers, nodes, edges }
  perFile.push({ rel, ...row })
  const g = perGroup.get(top) ?? { files: 0, lines: 0, nonblank: 0, layers: 0, nodes: 0, edges: 0 }
  for (const k of Object.keys(g)) g[k] += row[k]
  perGroup.set(top, g)
  for (const k of Object.keys(totals)) totals[k] += row[k]
}

const pad = (v, w) => String(v).padStart(w)
const header = `${'group'.padEnd(18)}${pad('files', 7)}${pad('lines', 8)}${pad('nonblank', 10)}${pad('layers', 8)}${pad('nodes', 8)}${pad('edges', 8)}`
console.log(`D2 report for ${root}\n`)
console.log(header)
console.log('-'.repeat(header.length))
for (const [name, g] of [...perGroup.entries()].sort((a, b) => b[1].lines - a[1].lines)) {
  console.log(`${name.padEnd(18)}${pad(g.files, 7)}${pad(g.lines, 8)}${pad(g.nonblank, 10)}${pad(g.layers, 8)}${pad(g.nodes, 8)}${pad(g.edges, 8)}`)
}
console.log('-'.repeat(header.length))
console.log(`${'total'.padEnd(18)}${pad(totals.files, 7)}${pad(totals.lines, 8)}${pad(totals.nonblank, 10)}${pad(totals.layers, 8)}${pad(totals.nodes, 8)}${pad(totals.edges, 8)}`)

// Markdown pages: the .md beside each .d2 (and the rest of the docs).
let md = { files: 0, lines: 0, nonblank: 0 }
for (const abs of [...walkFiles(content, '.md')]) {
  const text = fs.readFileSync(abs, 'utf-8')
  const lines = text.endsWith('\n') ? text.slice(0, -1).split('\n') : text.split('\n')
  md.files += 1
  md.lines += lines.length
  md.nonblank += lines.filter(l => l.trim() !== '').length
}
console.log(`\nMarkdown (.md): ${md.files} files, ${md.lines} lines (${md.nonblank} nonblank)`)

console.log('\nLargest files by lines:')
for (const f of perFile.sort((a, b) => b.lines - a.lines).slice(0, 10)) {
  console.log(`  ${pad(f.lines, 6)}  ${f.nodes.toString().padStart(4)} nodes  ${f.edges.toString().padStart(4)} edges  ${f.rel}`)
}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
