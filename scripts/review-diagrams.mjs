#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { execFileSync } from 'child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import yaml from 'js-yaml'
import { firefox } from 'playwright'
import { mask, RESERVED } from './report.mjs'

const CONTENT = fileURLToPath(new URL('../content', import.meta.url))
const VIEWER = 'http://localhost:41277'
const BOOKMARK = 'bookmark'
const ARROW = /<->|->|<-|--/
const SKIP_KEYS = new Set(['classes', 'vars', 'imports'])
const BOARD_CONTAINERS = new Set(['layers', 'scenarios', 'steps'])
const EDGE_KINDS = new Set(['block', 'plain', 'scalar', 'ref'])
const NODE_KINDS = new Set(['nblock', 'nleaf'])

// A node name: not a reserved key, board container, class/vars section, or spread.
const isNodeName = raw => {
  if (!raw || /^(\.\.\.|[@$&])/.test(raw) || raw === '_quality') return false
  // Parentheses, commas, pipes and ampersands outside quotes mean code or block text, not a name.
  if (/[(),|&]/.test(raw.replace(/"[^"]*"|'[^']*'/g, ''))) return false
  return !raw.split('.').some(seg => {
    const s = seg.trim()
    return RESERVED.has(s) || SKIP_KEYS.has(s) || BOARD_CONTAINERS.has(s)
  })
}

// A statement that declares a node: `name: Label` or a bare `name`, in a root, board or node scope.
const isNodeLeaf = (leaf, frame) => !frame.skip && ['root', 'board', 'node'].includes(frame.type) &&
  !ARROW.test(leaf.head) && isNodeName(leaf.raw) && leaf.value !== 'null' &&
  (leaf.colon === -1 || (leaf.value !== '' && !leaf.value.startsWith('|')))

function usage() {
  console.log(`Usage: bun run review:diagrams [--node-seconds N] [--edge-seconds N]

Review nodes and edges in the viewer in Firefox, one bookmark at a time.
Start the viewer first with npm run start.

  --node-seconds N  Seconds to show each node (default: 6)
  --edge-seconds N  Seconds to show each edge (default: 6)
  -h, --help        Show this help`)
}

function parseArgs(argv) {
  const seconds = { '--node-seconds': 6, '--edge-seconds': 6 }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      usage()
      return null
    }
    if (!Object.hasOwn(seconds, arg)) throw new Error(`unknown option ${arg}; see --help`)
    const raw = argv[++i]
    const value = Number(raw)
    if (!raw?.trim() || !Number.isFinite(value) || value < 0 || value * 1000 > 2 ** 31 - 1) {
      throw new Error(`${arg} must be a non-negative number of seconds (up to 2147483.647)`)
    }
    seconds[arg] = value
  }
  return seconds
}

// ---------------------------------------------------------------------------
// Pointer order: every .d2 named in pointers.yaml, in the order the file lists
// them, each once (a diagram can be listed under several places).
export function pointerDiagrams(content) {
  const tree = yaml.load(fs.readFileSync(path.join(content, 'pointers.yaml'), 'utf-8'))
  const seen = new Set()
  const out = []
  const visit = node => {
    if (Array.isArray(node)) return node.forEach(visit)
    if (node && typeof node === 'object') return Object.values(node).forEach(visit)
    if (typeof node === 'string' && node.endsWith('.d2')) {
      const rel = path.posix.normalize(node.replace(/^\.\//, ''))
      if (!seen.has(rel)) { seen.add(rel); out.push(rel) }
    }
  }
  visit(tree)
  return out
}

// ---------------------------------------------------------------------------
// Edge finder. Works on the masked source (comments and strings blanked, same
// length), so positions line up with the real text. It returns every arrow
// statement outside classes:/vars:/imports:, in source order:
//   block      `a -> b: { ... }`        (open/close are brace positions)
//   plain      `a -> b`                  (no value, no block)
//   scalar     `a -> b: some label`      (value is a label)
//   deletion   `(a -> b)[0]: null`       (not a declaration; never bookmarked)
// d2 block comments (""" ... """) hold prose, not statements: blank them, keeping newlines.
const blankBlockComments = src => src.replace(/"""[\s\S]*?("""|$)/g, m => m.replace(/[^\n]/g, ' '))

export function findEdges(src) {
  const M = mask(blankBlockComments(src))
  const edges = []
  const root = { type: 'root', head: '', skip: false, leaves: [], open: -1, board: null }
  const stack = [root]
  let start = 0
  const top = () => stack[stack.length - 1]

  const text = (from, to) => src.slice(from, to).trim() // real text, for display
  const trimmed = (from, to) => {
    const raw = M.slice(from, to)
    const s = from + (raw.length - raw.trimStart().length)
    return { s, e: s + raw.trim().length }
  }
  const leafOf = (s, e) => {
    const text = M.slice(s, e)
    const colon = text.indexOf(':')
    if (colon === -1) return { head: text.trim(), raw: src.slice(s, e).trim(), s, e, colon: -1, valueS: e, valueE: e, value: '' }
    const after = text.slice(colon + 1)
    const valueS = s + colon + 1 + (after.length - after.trimStart().length)
    return {
      head: text.slice(0, colon).trim(), raw: src.slice(s, s + colon).trim(), s, e,
      colon: s + colon, valueS, valueE: e, value: M.slice(valueS, e),
    }
  }

  const recordLeaf = (leaf, frame) => {
    frame.leaves.push(leaf)
    if (isNodeLeaf(leaf, frame)) {
      edges.push({
        kind: 'nleaf', raw: leaf.raw, leaf, siblings: frame.leaves,
        pos: leaf.s, board: frame.board, label: leaf.raw,
      })
    } else if (!frame.skip && ARROW.test(leaf.head)) {
      let kind = 'plain'
      if (leaf.colon !== -1) {
        if (leaf.value === 'null') kind = 'deletion'
        else if (/\)\[\d+\]/.test(leaf.head)) kind = /\.class$/.test(leaf.head) ? 'ref' : 'modifier'
        else kind = 'scalar'
      }
      edges.push({
        kind, leaf, pos: leaf.s, board: frame.board,
        label: text(leaf.s, leaf.colon === -1 ? leaf.e : leaf.colon),
      })
    }
  }

  let brackets = 0 // inside [ ... ] a ';' separates list items, not statements
  for (let i = 0; i <= M.length; i++) {
    const ch = i < M.length ? M[i] : '\n'
    if (ch === '[') brackets++
    else if (ch === ']') brackets = Math.max(0, brackets - 1)
    if (ch !== ';' && ch !== '\n' && ch !== '{' && ch !== '}') continue
    if (brackets > 0) continue
    const frame = top()
    const { s, e } = trimmed(start, i)
    const hasText = e > s

    if (ch === '{') {
      const leaf = hasText ? leafOf(s, e) : { head: '', s, e, value: '', valueS: e, valueE: e, colon: -1 }
      let type = 'node'
      if (ARROW.test(leaf.head)) type = 'edge'
      else if (SKIP_KEYS.has(leaf.head)) type = 'skip'
      else if (frame.type === 'root' && BOARD_CONTAINERS.has(leaf.head)) type = 'container'
      else if (frame.type === 'container') type = 'board'
      else if (frame.type === 'edge' || frame.type === 'reserved' || !isNodeName(leaf.raw)) type = 'reserved'
      stack.push({
        type, head: leaf.head, skip: frame.skip || type === 'skip' || type === 'reserved',
        // the root-level board this edge sits in (a layers/steps child); null outside boards
        board: type === 'board' ? leaf.raw.replace(/^(["'])(.*)\1$/, '$2') : frame.board,
        leaves: [], open: i, s, e, headS: s, headE: e, colonS: leaf.colon,
      })
    } else if (ch === '}') {
      if (hasText) recordLeaf(leafOf(s, e), frame)
      if (stack.length > 1) {
        const closed = stack.pop()
        if (!closed.skip && (closed.type === 'edge' || closed.type === 'node')) {
          edges.push({
            kind: closed.type === 'edge' ? 'block' : 'nblock', head: closed.head, pos: closed.s,
            open: closed.open, close: i, leaves: closed.leaves, lineStart: closed.s,
            board: closed.board, colon: closed.colonS,
            label: text(closed.s, closed.colonS === -1 ? closed.e : closed.colonS),
          })
        }
      }
    } else if (hasText) {
      recordLeaf(leafOf(s, e), frame)
    }
    if (ch === '{' || ch === '}' || ch === ';' || ch === '\n') start = i + 1
  }
  edges.sort((a, b) => a.pos - b.pos)
  return edges
}

// Statements that declare or restyle an edge: block, plain, scalar, and
// `(a -> b)[0].class: x` (ref). Deletions and other `(a -> b)[0].x` edits are not counted.
export const declarations = edges => edges.filter(e => EDGE_KINDS.has(e.kind) || NODE_KINDS.has(e.kind))

// The statement that holds an edge's class list, or null.
const classLeafOf = edge => {
  if (edge.kind === 'block' || edge.kind === 'nblock') return edge.leaves.find(l => l.head === 'class') ?? null
  if (edge.kind === 'ref') return edge.leaf
  if (edge.kind === 'nleaf') return edge.siblings.find(l => l.raw === `${edge.raw}.class`) ?? null
  return null
}

// ---------------------------------------------------------------------------
// Bookmark edit for one edge. Returns the new source, or null if the edge is
// already bookmarked.
export function bookmarkEdge(src, edge) {
  const cls = classLeafOf(edge)
  const listWith = value => {
    const v = value.trim()
    if (v === '') return `[${BOOKMARK}]`
    if (v.startsWith('[') && v.endsWith(']')) {
      const inner = v.slice(1, -1).trim().replace(/;\s*$/, '')
      return `[${inner ? `${inner}; ` : ''}${BOOKMARK}]`
    }
    return `[${v}; ${BOOKMARK}]`
  }

  if (cls) {
    const value = src.slice(cls.valueS, cls.valueE)
    if (tokensHave(value)) return null
    return src.slice(0, cls.valueS) + listWith(value) + src.slice(cls.valueE)
  }

  if (edge.kind === 'block' || edge.kind === 'nblock') {
    const inner = src.slice(edge.open + 1, edge.close)
    if (inner.trim() === '') {
      return src.slice(0, edge.open + 1) + `class: [${BOOKMARK}]` + src.slice(edge.open + 1)
    }
    if (inner.includes('\n')) {
      const firstLine = inner.split('\n').slice(1).find(l => l.trim() !== '') ?? ''
      const indent = firstLine.match(/^\s*/)[0] || lineIndent(src, edge.lineStart) + '  '
      return src.slice(0, edge.open + 1) + `\n${indent}class: [${BOOKMARK}]` + src.slice(edge.open + 1)
    }
    // single line: {label: x} -> {label: x; class: [bookmark]}
    const body = inner.trimEnd()
    const at = edge.open + 1 + body.length
    const sep = body.endsWith(';') ? ' ' : '; '
    return src.slice(0, at) + `${sep}class: [${BOOKMARK}]` + src.slice(at)
  }

  if (edge.kind === 'nleaf') {
    // The node has no class statement yet: add `name.class: [bookmark]` after it.
    const { s, e } = edge.leaf
    const lineStart = src.lastIndexOf('\n', s - 1) + 1
    const lineEndAt = src.indexOf('\n', e)
    const lineEnd = lineEndAt === -1 ? src.length : lineEndAt
    const tail = src.slice(e, lineEnd).trim()
    if (src.slice(lineStart, s).trim() === '' && (tail === '' || tail.startsWith('#'))) {
      const indent = src.slice(lineStart, s)
      return src.slice(0, lineEnd) + `\n${indent}${edge.raw}.class: [${BOOKMARK}]` + src.slice(lineEnd)
    }
    return src.slice(0, e) + `; ${edge.raw}.class: [${BOOKMARK}]` + src.slice(e)
  }

  if (edge.kind === 'plain') {
    const at = edge.leaf.e
    return src.slice(0, at) + `: {class: [${BOOKMARK}]}` + src.slice(at)
  }

  if (edge.kind === 'scalar') {
    const { valueS, valueE } = edge.leaf
    const label = src.slice(valueS, valueE)
    return src.slice(0, valueS) + `{label: ${label}; class: [${BOOKMARK}]}` + src.slice(valueE)
  }
  throw new Error(`unknown edge kind ${edge.kind}`)
}

function lineIndent(src, pos) {
  const lineStart = src.lastIndexOf('\n', pos - 1) + 1
  return src.slice(lineStart, pos).match(/^\s*/)[0]
}

// Does a class value (`x`, `[x; y]`) already include the bookmark class?
function tokensHave(value) {
  return value.replace(/^\[|\]$/g, '').split(/[;,\n]/).some(t =>
    t.trim().replace(/^(["'])(.*)\1$/, '$2') === BOOKMARK)
}

export function* reviewFiles(content = CONTENT) {
  const root = fs.realpathSync(content)
  const privateDir = path.join(root, 'tech', 'cardforge')
  const privateReal = fs.existsSync(privateDir) ? fs.realpathSync(privateDir) : privateDir
  for (const rel of pointerDiagrams(root)) {
    const candidate = path.resolve(root, rel)
    if (!candidate.startsWith(root + path.sep) || candidate.startsWith(privateDir + path.sep)) continue
    if (!fs.existsSync(candidate)) {
      console.warn(`Skipping missing diagram: ${rel}`)
      continue
    }
    const abs = fs.realpathSync(candidate)
    if (abs.startsWith(root + path.sep) && !abs.startsWith(privateReal + path.sep)) yield { abs, rel }
  }
}

async function main() {
  const seconds = parseArgs(process.argv.slice(2))
  if (!seconds) return

  try {
    const response = await fetch(VIEWER, { signal: AbortSignal.timeout(3000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch {
    throw new Error(`viewer not reachable at ${VIEWER}; start it with \`npm run start\``)
  }

  const browser = await firefox.launch({ headless: false })
  const stop = new AbortController()
  const interrupt = () => {
    process.exitCode = 130
    stop.abort()
    void browser.close().catch(() => {})
  }
  process.once('SIGINT', interrupt)
  process.once('SIGTERM', interrupt)
  try {
    const page = await browser.newPage({ viewport: null })
    const svg = page.locator('.diagram-content > svg')
    const bookmarkSelector = `.diagram-content > svg .${BOOKMARK}`
    // Let the viewer finish recompiling before starting the review timer.
    const waitForBookmarks = async (count, present) => {
      await page.waitForFunction(({ selector, count, present }) => {
        return (document.querySelectorAll(selector).length > count) === present
      }, { selector: bookmarkSelector, count, present }, { timeout: 20000 })
    }

    let reviewed = 0
    for (const { abs, rel } of reviewFiles()) {
      const source = fs.readFileSync(abs, 'utf-8')
      let shown
      for (const item of declarations(findEdges(source))) {
        stop.signal.throwIfAborted()
        const kind = NODE_KINDS.has(item.kind) ? 'node' : 'edge'
        const where = `${rel}:${source.slice(0, item.pos).split('\n').length}`
        const view = [...rel.split('/'), ...(item.board ? [item.board] : [])].map(encodeURIComponent).join('/')
        if (view !== shown) {
          await page.goto(`${VIEWER}/${view}`, { waitUntil: 'domcontentloaded' })
          await svg.waitFor({ timeout: 20000 })
          shown = view
        }

        const next = bookmarkEdge(source, item)
        const count = await page.locator(bookmarkSelector).count()
        if (fs.readFileSync(abs, 'utf-8') !== source) throw new Error(`${rel} changed during review; stopping`)
        try {
          if (next !== null) {
            fs.writeFileSync(abs, next)
            try {
              execFileSync('d2', ['validate', abs], { stdio: 'pipe' })
            } catch (err) {
              throw new Error(`d2 validate failed at ${where}:\n${err.stderr?.toString() ?? err.message}`)
            }
            await waitForBookmarks(count, true).catch(err => {
              throw new Error(`${where}: bookmark did not render (${err.message})`)
            })
          }
          console.log(`${where}  ${kind}  ${item.label.replace(/\s+/g, ' ')}`)
          await sleep(seconds[`--${kind}-seconds`] * 1000, undefined, { signal: stop.signal })
          reviewed++
        } finally {
          if (next !== null) {
            if (fs.readFileSync(abs, 'utf-8') !== next) {
              throw new Error(`${rel} changed during review; temporary bookmark not removed to avoid overwriting changes`)
            }
            fs.writeFileSync(abs, source)
          }
        }
        if (next !== null) await waitForBookmarks(count, false)
      }
    }
    console.log(`Reviewed ${reviewed} nodes and edges.`)
  } catch (err) {
    if (!stop.signal.aborted) throw err
    if (err.message.includes('temporary bookmark not removed')) console.error(err.message)
  } finally {
    process.removeListener('SIGINT', interrupt)
    process.removeListener('SIGTERM', interrupt)
    await browser.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch(err => {
    console.error(`review:diagrams: ${err.message}`)
    process.exitCode = 1
  })
}
