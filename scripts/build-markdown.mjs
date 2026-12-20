// Static-deploy support for .md pages (MarkdownPanel). GitHub Pages has no
// backend, so /api/md/source and /api/md/render don't exist there. For every
// .md referenced in pointers.yaml this writes, into dist/:
//
//   <page>.md.txt                    the markdown source (same .txt convention
//                                    deploy.yml uses for .d2 sources)
//   <page>.md.snippets/<hash>.svg    each ```render d2 fence, compiled exactly
//                                    as the dev server would (`d2 - -`, cwd =
//                                    the .md's directory)
//
// <hash> is snippetHash() of the fence's text as marked's lexer returns it —
// the same lexer the browser uses — so MarkdownPanel can find the file from
// the code it is holding. Keep the two hash functions in sync.
//
// Usage: node scripts/build-markdown.mjs [outDir]   (default dist/, after `bun run build`)

import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'
import yaml from 'js-yaml'
import { marked } from 'marked'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] ?? path.join(root, 'dist'))
const RENDER_D2_LANG = /^render\s+d2\b/

export function snippetHash(code) {
  return crypto.createHash('sha1').update(code, 'utf8').digest('hex').slice(0, 16)
}

function collectMdPaths(node, out = new Set()) {
  if (typeof node === 'string') {
    if (node.endsWith('.md')) out.add(node.replace(/^\.?\//, ''))
  } else if (Array.isArray(node)) {
    node.forEach(n => collectMdPaths(n, out))
  } else if (node && typeof node === 'object') {
    Object.values(node).forEach(n => collectMdPaths(n, out))
  }
  return out
}

const pointers = yaml.load(fs.readFileSync(path.join(root, 'content', 'pointers.yaml'), 'utf-8'))
const failed = []

for (const rel of collectMdPaths(pointers)) {
  const src = path.join(root, 'content', rel)
  if (!fs.existsSync(src)) {
    console.warn(`skip ${rel}: listed in pointers.yaml but not on disk`)
    continue
  }
  const text = fs.readFileSync(src, 'utf-8')
  fs.mkdirSync(path.dirname(path.join(dist, rel)), { recursive: true })
  fs.writeFileSync(path.join(dist, `${rel}.txt`), text)

  const snippetDir = path.join(dist, `${rel}.snippets`)
  fs.mkdirSync(snippetDir, { recursive: true })

  for (const token of marked.lexer(text)) {
    if (token.type !== 'code' || !RENDER_D2_LANG.test(token.lang ?? '')) continue
    const result = spawnSync('d2', ['-', '-'], {
      cwd: path.dirname(src),
      input: token.text,
      encoding: 'utf8',
    })
    if (result.status !== 0 || !result.stdout.includes('<svg')) {
      console.log(`::error file=${rel}::d2 failed for a render d2 snippet in ${rel}\n${result.stderr}`)
      failed.push(rel)
      continue
    }
    fs.writeFileSync(path.join(snippetDir, `${snippetHash(token.text)}.svg`), result.stdout)
    console.log(`${rel}: rendered snippet ${snippetHash(token.text)}`)
  }
}

if (failed.length) {
  console.error(`render d2 snippets failed in: ${[...new Set(failed)].join(', ')}`)
  process.exit(1)
}
