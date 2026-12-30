import express from 'express'
import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import yaml from 'js-yaml'
import { buildTagsIndex } from './scripts/lib/tags.mjs'
import { sortBoardFiles } from './scripts/lib/boardOrder.mjs'

const __filename = fileURLToPath(import.meta.url)
const ROOT_DIR = path.dirname(__filename)
// Diagram content (d2, md, svg, icons) lives under content/. URLs are still the
// paths relative to content/, e.g. /tech/dev/make.d2 → content/tech/dev/make.d2.
const CONTENT_DIR = path.join(ROOT_DIR, 'content')

const app = express()
app.use(express.json())

// Serve compiled diagram SVGs. Most diagrams live under tech/, but a diagram
// may also sit at the repo root next to classes.d2 (e.g. class_legend.d2), and
// d2 writes its output beside the source — so resolve any repo-relative .svg
// request, with a traversal guard and an explicit deny-list for non-diagram dirs.
const SVG_DENY = new Set(['node_modules', 'dist', 'src', '.git', '.github'])

app.get(/^\/.+\.svg$/, (req, res, next) => {
  const rel = decodeURIComponent(req.path.slice(1))
  const fullPath = path.join(CONTENT_DIR, rel)
  if (!fullPath.startsWith(CONTENT_DIR + path.sep)) return res.status(400).end()
  if (SVG_DENY.has(rel.split('/')[0])) return next()
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return next()
  res.setHeader('Content-Type', 'image/svg+xml')
  fs.createReadStream(fullPath).pipe(res)
})

// The navigator fetches /pointers.yaml (no-cache: it is polled every 2 s).
app.get('/pointers.yaml', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache')
  res.type('text/yaml')
  res.sendFile(path.join(CONTENT_DIR, 'pointers.yaml'))
})

// Serve remaining static files (JSON manifests, etc.) from tech/
app.use('/tech', express.static(path.join(CONTENT_DIR, 'tech'), {
  setHeaders: (res, filepath) => {
    if (filepath.endsWith('.svg')) {
      res.setHeader('Content-Type', 'image/svg+xml')
    }
  },
  extensions: ['svg']
}))

// Store active d2 watch processes
const watchProcesses = new Map()

// Store SSE clients for each diagram
const sseClients = new Map()

// Store SVG file watchers — started lazily when SSE clients connect (mirrors mmd pattern)
const svgWatchers = new Map()  // diagramPath → { watcher, timer }

// Pending delayed stops, scheduled when a diagram's last SSE client disconnects.
// The grace period lets a page refresh reconnect without losing its d2 -w process —
// killing and respawning it would force a full recompile of an unchanged diagram.
const watcherStopTimers = new Map()  // diagramPath → Timeout
const WATCHER_STOP_GRACE_MS = 30_000

function cancelPendingStop(diagramPath) {
  const timer = watcherStopTimers.get(diagramPath)
  if (timer) {
    clearTimeout(timer)
    watcherStopTimers.delete(diagramPath)
  }
}

// Stop a diagram's watch process, if any. The map entry is removed up front;
// the close handler's identity guard keeps a dying process from ever deleting
// a successor's entry.
function stopWatcher(diagramPath) {
  const proc = watchProcesses.get(diagramPath)
  if (!proc) return
  watchProcesses.delete(diagramPath)
  proc.kill()
}

app.post('/api/tech/watch', (req, res) => {
  const { diagramPath } = req.body

  if (!diagramPath) {
    return res.status(400).json({ error: 'diagramPath is required' })
  }

  cancelPendingStop(diagramPath)

  // Reuse a healthy running watcher. A page refresh re-POSTs this endpoint, and
  // killing + respawning d2 -w would force a full recompile of an unchanged
  // diagram — during which d2 deletes and rewrites the output SVGs, blanking
  // the viewer for the duration of the compile.
  if (watchProcesses.has(diagramPath)) {
    return res.json({ success: true, message: `Already watching ${diagramPath}` })
  }

  // Remove leading slash and construct file path
  const filePath = diagramPath.startsWith('/') ? diagramPath.slice(1) : diagramPath
  const fullPath = path.join(CONTENT_DIR, filePath)

  // Prevent path traversal - ensure path is within CONTENT_DIR
  if (!fullPath.startsWith(CONTENT_DIR + path.sep)) {
    return res.status(400).json({ error: 'Invalid path' })
  }

  console.log('Starting d2 watch process')

  // Spawn d2 -w process with --browser 0 to prevent opening a new tab.
  // d2's watch mode reads $PORT/$HOST and defaults to a random free port
  // (localhost:0) only when PORT is unset. dev.sh runs this server as
  // `PORT="${BACKEND_PORT}" node server.js`, so that fixed PORT is otherwise
  // inherited by every spawned d2 child — the first watcher grabs the
  // backend's own port and every subsequent one fails with "address already
  // in use". Strip PORT/HOST from the child's env so each watcher still gets
  // its own random port.
  const d2Env = { ...process.env }
  delete d2Env.PORT
  delete d2Env.HOST
  const d2Process = spawn('d2', ['-w', '--browser', '0', fullPath], {
    cwd: CONTENT_DIR,
    env: d2Env,
  })

  let stderrBuffer = ''

  const notifyClients = (message) => {
    const clients = sseClients.get(diagramPath) || []
    clients.forEach((client) => {
      client.write(`data: ${JSON.stringify(message)}\n\n`)
    })
  }

  d2Process.stdout.on('data', (data) => {
    console.log(`d2 [${diagramPath}]: ${data.toString()}`)
  })

  d2Process.stderr.on('data', (data) => {
    const output = data.toString()
    console.log(`d2 [${diagramPath}]: ${output}`)

    // d2 uses stderr for both info and errors, prefixing each line with
    // "success:", "info:", "warn:", or "err:" — classify on that prefix
    // rather than searching the whole chunk, since a plain substring search
    // for "err" also matches paths like tech/hackerrank/*.d2
    stderrBuffer += output

    const isErrorLine = output
      .split('\n')
      .some((line) => /^\s*err(or)?:/i.test(line))

    if (isErrorLine) {
      notifyClients({
        type: 'error',
        message: 'D2 compilation error - check server logs for details',
        error: stderrBuffer.trim()
      })
    } else {
      stderrBuffer = ''
    }
  })

  d2Process.on('close', (code) => {
    console.log(`d2 process for ${diagramPath} exited with code ${code}`)
    if (code !== 0 && code !== null) {
      notifyClients({
        type: 'error',
        message: `D2 process exited with code ${code}`,
        error: stderrBuffer.trim()
      })
    }
    // Only clear the map entry if it still points to THIS process. A replaced
    // process takes 1-2s to die after SIGTERM; when its close fires, the map
    // already holds its successor — deleting unconditionally would untrack the
    // live successor, making it unkillable by every future watch/unwatch call
    // (this was the source of the duplicate d2 -w process leak).
    if (watchProcesses.get(diagramPath) === d2Process) {
      watchProcesses.delete(diagramPath)
    }
  })

  watchProcesses.set(diagramPath, d2Process)

  res.json({ success: true, message: `Started watching ${diagramPath}` })
})

// SSE endpoint for diagram events — lazily starts an fs.watch on the SVG output file,
// mirroring the mmd pattern. This is authoritative: fires when d2 writes its SVG to disk.
app.get('/api/tech/events/:diagramPath(*)', (req, res) => {
  const diagramPath = '/' + req.params.diagramPath

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  if (!sseClients.has(diagramPath)) sseClients.set(diagramPath, [])
  sseClients.get(diagramPath).push(res)

  // A viewer is (re)attached — keep the d2 -w process alive
  cancelPendingStop(diagramPath)

  // Start watching the SVG output for this diagram if not already doing so.
  // d2 writes single-board output next to the source (foo.d2 → foo.svg) and
  // multi-board output into a sibling directory (foo.d2 → foo/index.svg,
  // foo/<layer>.svg, …), so watch both locations at any nesting depth.
  if (!svgWatchers.has(diagramPath)) {
    const rel = diagramPath.startsWith('/') ? diagramPath.slice(1) : diagramPath
    const fullD2 = path.join(CONTENT_DIR, rel)
    const svgDir = path.dirname(fullD2)
    const svgName = path.basename(fullD2).replace(/\.d2$/, '.svg')
    const scenarioDir = fullD2.replace(/\.d2$/, '')
    const scenarioDirName = path.basename(scenarioDir)

    const entry = {
      watchers: [],
      scenarioWatched: false,
      timer: null,
      close() { this.watchers.forEach(w => w.close()) },
    }

    const notify = () => {
      if (entry.timer) clearTimeout(entry.timer)
      entry.timer = setTimeout(() => {
        const clients = sseClients.get(diagramPath) || []
        clients.forEach(c => c.write(`data: ${JSON.stringify({ type: 'success', message: 'Diagram compiled successfully' })}\n\n`))
      }, 150)
    }

    const watchScenarioDir = () => {
      if (entry.scenarioWatched) return true
      if (!fs.existsSync(scenarioDir) || !fs.statSync(scenarioDir).isDirectory()) return false
      try {
        const w = fs.watch(scenarioDir, (event, filename) => {
          if (filename && filename.endsWith('.svg')) notify()
        })
        entry.watchers.push(w)
        entry.scenarioWatched = true
        return true
      } catch (_) {
        return false
      }
    }

    if (fs.existsSync(svgDir)) {
      const w = fs.watch(svgDir, (event, filename) => {
        if (!filename) return
        if (filename === svgName) notify()
        // d2 creates the multi-board output dir on first compile — attach a
        // watcher as soon as it appears and notify for the initial write
        else if (filename === scenarioDirName && watchScenarioDir()) notify()
      })
      entry.watchers.push(w)
    }
    watchScenarioDir()

    svgWatchers.set(diagramPath, entry)
  }

  req.on('close', () => {
    const clients = sseClients.get(diagramPath) || []
    const index = clients.indexOf(res)
    if (index > -1) clients.splice(index, 1)
    if (clients.length === 0) {
      sseClients.delete(diagramPath)
      const entry = svgWatchers.get(diagramPath)
      if (entry) {
        if (entry.timer) clearTimeout(entry.timer)
        entry.close()
        svgWatchers.delete(diagramPath)
      }
      // Last viewer left — stop the d2 -w process after a grace period, so a
      // page refresh (SSE drops and reconnects within a second or two) keeps
      // the warm watcher instead of forcing a full recompile.
      cancelPendingStop(diagramPath)
      watcherStopTimers.set(diagramPath, setTimeout(() => {
        watcherStopTimers.delete(diagramPath)
        if (!sseClients.has(diagramPath)) stopWatcher(diagramPath)
      }, WATCHER_STOP_GRACE_MS))
    }
  })
})

// List scenario SVGs for a given diagram path
app.get('/api/tech/scenarios/:diagramPath(*)', (req, res) => {
  const diagramPath = req.params.diagramPath
  const fullPath = path.join(CONTENT_DIR, diagramPath)

  // Prevent path traversal
  if (!fullPath.startsWith(CONTENT_DIR)) {
    return res.status(400).json({ error: 'Invalid path' })
  }

  // Scenario folder is the d2 file path with .d2 stripped
  const scenarioDir = fullPath.replace(/\.d2$/, '')

  if (!fs.existsSync(scenarioDir) || !fs.statSync(scenarioDir).isDirectory()) {
    return res.json({ scenarios: null })
  }

  // Declaration order, not alphabetical: steps build on the one declared
  // before them (see scripts/lib/boardOrder.mjs).
  let d2Source = null
  try { d2Source = fs.readFileSync(fullPath, 'utf-8') } catch { /* no source: falls back to alphabetical */ }
  const svgFiles = sortBoardFiles(fs.readdirSync(scenarioDir).filter(f => f.endsWith('.svg')), d2Source)

  if (svgFiles.length === 0) {
    return res.json({ scenarios: null })
  }

  const basePath = '/' + path.relative(CONTENT_DIR, scenarioDir)
  res.json({
    scenarios: svgFiles.map(f => ({
      name: f === 'index.svg' ? 'base' : f.replace('.svg', ''),
      path: `${basePath}/${f}`,
    })),
  })
})

// ── Architecture YAML endpoints ───────────────────────────────────────────────

function loadYamlFile(filePath) {
  try {
    return yaml.load(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    return null
  }
}

// Serve all architecture YAML files as a single merged bundle
app.get('/api/arch/data', (req, res) => {
  const archDir = path.join(CONTENT_DIR, 'architecture')
  const result = { nodes: {}, edges: {}, views: {} }

  const nodesDir = path.join(archDir, 'nodes')
  if (fs.existsSync(nodesDir)) {
    for (const f of fs.readdirSync(nodesDir).filter(f => f.endsWith('.yaml'))) {
      const data = loadYamlFile(path.join(nodesDir, f))
      if (data && typeof data === 'object') {
        // strip the top-level repo/repo_url/notes meta keys
        for (const [k, v] of Object.entries(data)) {
          if (!['repo', 'repo_url', 'notes'].includes(k)) result.nodes[k] = v
        }
      }
    }
  }

  for (const key of ['edges', 'views']) {
    const filePath = path.join(archDir, `${key}.yaml`)
    if (fs.existsSync(filePath)) result[key] = loadYamlFile(filePath) ?? {}
  }

  res.json(result)
})

// Serve raw .d2 source text
app.get('/api/d2/source/:d2Path(*)', (req, res) => {
  const d2Path = req.params.d2Path  // repo-relative, e.g. tech/dev/make.d2
  const fullPath = path.join(CONTENT_DIR, d2Path)

  if (!fullPath.startsWith(CONTENT_DIR + path.sep)) {
    return res.status(400).json({ error: 'Invalid path' })
  }

  const filePath = fullPath.endsWith('.d2') ? fullPath : fullPath + '.d2'

  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') return res.status(404).json({ error: 'D2 file not found' })
      return res.status(500).json({ error: 'Failed to read D2 file' })
    }
    res.type('text/plain').send(data)
  })
})

// ── Mermaid (.mmd) support ────────────────────────────────────────────────────

// Serve raw .mmd source text
app.get('/api/mmd/source/:mmdPath(*)', (req, res) => {
  const mmdPath = req.params.mmdPath  // repo-relative, e.g. tech/foo.mmd
  const fullPath = path.join(CONTENT_DIR, mmdPath)

  if (!fullPath.startsWith(CONTENT_DIR + path.sep)) {
    return res.status(400).json({ error: 'Invalid path' })
  }

  const filePath = fullPath.endsWith('.mmd') ? fullPath : fullPath + '.mmd'

  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') return res.status(404).json({ error: 'MMD file not found' })
      return res.status(500).json({ error: 'Failed to read MMD file' })
    }
    res.type('text/plain').send(data)
  })
})

// SSE endpoint — streams file-change events for a .mmd file using fs.watch
const mmdWatchClients = new Map()  // mmdPath → Set<res>
const mmdWatchers = new Map()      // mmdPath → FSWatcher

app.get('/api/mmd/events/:mmdPath(*)', (req, res) => {
  const mmdPath = '/' + req.params.mmdPath  // e.g. /tech/SDPVEDO-7489.mmd

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  if (!mmdWatchClients.has(mmdPath)) mmdWatchClients.set(mmdPath, new Set())
  mmdWatchClients.get(mmdPath).add(res)

  // Start fs.watch for this file if not already watching
  if (!mmdWatchers.has(mmdPath)) {
    const filePath = path.join(CONTENT_DIR, mmdPath.startsWith('/') ? mmdPath.slice(1) : mmdPath)

    // Prevent path traversal - ensure path is within CONTENT_DIR
    if (!filePath.startsWith(CONTENT_DIR + path.sep)) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Invalid path' })}\n\n`)
      return res.end()
    }

    if (fs.existsSync(filePath)) {
      const watcher = fs.watch(filePath, () => {
        const clients = mmdWatchClients.get(mmdPath)
        if (clients) {
          clients.forEach(client => {
            client.write(`data: ${JSON.stringify({ type: 'change' })}\n\n`)
          })
        }
      })
      mmdWatchers.set(mmdPath, watcher)
    }
  }

  req.on('close', () => {
    const clients = mmdWatchClients.get(mmdPath)
    if (clients) {
      clients.delete(res)
      if (clients.size === 0) {
        mmdWatchClients.delete(mmdPath)
        const watcher = mmdWatchers.get(mmdPath)
        if (watcher) { watcher.close(); mmdWatchers.delete(mmdPath) }
      }
    }
  })
})

// ── Markdown (.md) with embedded d2 ───────────────────────────────────────────
//
// A .md file is rendered client-side (marked); each ```render d2 fence in it is
// compiled here by piping the snippet into `d2 - -` with cwd set to the .md's
// own directory, so imports like `...@"./Foo.d2".layers.1_bar` resolve
// relative to the markdown file — exactly as they would from a .d2 beside it.
// Nothing is written to disk, so the directory watcher below never sees
// its own output.

function resolveRepoPath(rel) {
  const clean = rel.replace(/^\.?\//, '')
  const full = path.join(CONTENT_DIR, clean)
  return full.startsWith(CONTENT_DIR + path.sep) ? full : null
}

app.get('/api/md/source/:mdPath(*)', (req, res) => {
  const fullPath = resolveRepoPath(req.params.mdPath)
  if (!fullPath || !fullPath.endsWith('.md')) return res.status(400).json({ error: 'Invalid path' })
  fs.readFile(fullPath, 'utf-8', (err, data) => {
    if (err) return res.status(err.code === 'ENOENT' ? 404 : 500).json({ error: err.message })
    res.type('text/plain').send(data)
  })
})

// d2 resolves `..` in an import against the physical cwd, so a snippet run inside
// a symlinked folder (content/tech/cardforge) can't reach content/classes.d2.
// Run those from CONTENT_DIR with each import prefixed by the note's folder.
function snippetContext(fullPath, code) {
  const dir = path.dirname(fullPath)
  if (!fs.existsSync(dir) || fs.realpathSync(dir) === fs.realpathSync(CONTENT_DIR) + dir.slice(CONTENT_DIR.length)) {
    return { cwd: dir, code }
  }
  const rel = path.relative(CONTENT_DIR, dir)
  return { cwd: CONTENT_DIR, code: code.replace(/@"([^"]+)"/g, (_, target) => `@"${path.join(rel, target)}"`) }
}

app.post('/api/md/render', (req, res) => {
  const { mdPath, code } = req.body
  if (typeof mdPath !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'mdPath and code are required' })
  }
  const fullPath = resolveRepoPath(mdPath)
  if (!fullPath) return res.status(400).json({ error: 'Invalid path' })

  // Same PORT/HOST stripping as the watcher spawn above.
  const d2Env = { ...process.env }
  delete d2Env.PORT
  delete d2Env.HOST
  const snippet = snippetContext(fullPath, code)
  const d2 = spawn('d2', ['-', '-'], { cwd: snippet.cwd, env: d2Env })

  let stdout = ''
  let stderr = ''
  d2.stdout.on('data', d => { stdout += d })
  d2.stderr.on('data', d => { stderr += d })
  d2.on('error', err => res.headersSent || res.status(500).json({ error: err.message }))
  d2.on('close', exitCode => {
    if (res.headersSent) return
    if (exitCode !== 0 || !stdout.includes('<svg')) {
      // d2 names stdin "-" in its messages ("failed to compile -: -:1:1: …");
      // relabel it so line numbers read as positions within the snippet.
      const msg = stderr
        .replace(/failed to compile -: /g, '')
        .replace(/(^|\s)-:(\d)/g, '$1snippet:$2')
        .trim()
      return res.json({ error: msg || `d2 exited with code ${exitCode}` })
    }
    res.json({ svg: stdout })
  })
  d2.stdin.end(snippet.code)
})

// SSE: fires {type:'change'} when the .md, or any .d2 in a directory its
// snippets import from, changes. The import directories are re-derived from
// the .md on every change, so adding an `@"../other/x"` starts watching ../other.
const IMPORT_RE = /@"([^"]+)"|@([^\s".;{}]+)/g

function importDirsOf(mdFullPath) {
  const dirs = new Set([path.dirname(mdFullPath)])
  let text = ''
  try { text = fs.readFileSync(mdFullPath, 'utf-8') } catch { return dirs }
  for (const m of text.matchAll(IMPORT_RE)) {
    const target = path.resolve(path.dirname(mdFullPath), m[1] ?? m[2])
    if (target.startsWith(CONTENT_DIR + path.sep)) dirs.add(path.dirname(target))
  }
  return dirs
}

const mdWatchClients = new Map()  // fullPath → Set<res>
const mdWatchers = new Map()      // fullPath → { watchers: Map<dir, FSWatcher>, timer }

function refreshMdWatchers(fullPath) {
  const entry = mdWatchers.get(fullPath)
  if (!entry) return
  const wanted = importDirsOf(fullPath)
  for (const [dir, w] of entry.watchers) {
    if (!wanted.has(dir)) { w.close(); entry.watchers.delete(dir) }
  }
  for (const dir of wanted) {
    if (entry.watchers.has(dir) || !fs.existsSync(dir)) continue
    try {
      entry.watchers.set(dir, fs.watch(dir, (_event, filename) => {
        if (!filename) return
        const changed = path.join(dir, filename)
        if (changed !== fullPath && !filename.endsWith('.d2')) return
        if (entry.timer) clearTimeout(entry.timer)
        entry.timer = setTimeout(() => {
          refreshMdWatchers(fullPath)
          for (const c of mdWatchClients.get(fullPath) || []) {
            c.write(`data: ${JSON.stringify({ type: 'change' })}\n\n`)
          }
        }, 150)
      }))
    } catch { /* directory vanished between existsSync and watch */ }
  }
}

app.get('/api/md/events/:mdPath(*)', (req, res) => {
  const fullPath = resolveRepoPath(req.params.mdPath)
  if (!fullPath) return res.status(400).end()

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  if (!mdWatchClients.has(fullPath)) mdWatchClients.set(fullPath, new Set())
  mdWatchClients.get(fullPath).add(res)
  if (!mdWatchers.has(fullPath)) {
    mdWatchers.set(fullPath, { watchers: new Map(), timer: null })
    refreshMdWatchers(fullPath)
  }

  req.on('close', () => {
    const clients = mdWatchClients.get(fullPath)
    if (!clients) return
    clients.delete(res)
    if (clients.size > 0) return
    mdWatchClients.delete(fullPath)
    const entry = mdWatchers.get(fullPath)
    if (entry) {
      if (entry.timer) clearTimeout(entry.timer)
      entry.watchers.forEach(w => w.close())
      mdWatchers.delete(fullPath)
    }
  })
})

// ── Batch file-existence check (shared for .d2 and .mmd) ──────────────────────

// Quality-tag index — { vocabulary: string[], tags: { '/tech/foo.d2': string[] } }.
// Rescans on each request so tag edits show up without a server restart;
// the scan reads ~100 small files, cheap enough to skip caching.
app.get('/api/tech/tags', (req, res) => {
  try {
    res.json(buildTagsIndex(CONTENT_DIR))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Batch file-existence check — accepts { paths: string[] }, returns { [path]: boolean }
app.post('/api/tech/exists', (req, res) => {
  const { paths } = req.body
  if (!Array.isArray(paths)) {
    return res.status(400).json({ error: 'paths must be an array' })
  }
  const results = {}
  for (const p of paths) {
    // Normalise ./tech/foo.d2 → tech/foo.d2 and /tech/foo.d2 → tech/foo.d2
    let rel = p
    if (rel.startsWith('./')) rel = rel.slice(2)
    if (rel.startsWith('/')) rel = rel.slice(1)
    const fullPath = path.join(CONTENT_DIR, rel)
    if (!fullPath.startsWith(CONTENT_DIR)) {
      results[p] = false
    } else {
      results[p] = fs.existsSync(fullPath)
    }
  }
  // Also handle .mmd paths rooted outside of ./tech/ via the same logic above
  res.json(results)
})

// Cleanup on exit
process.on('SIGINT', () => {
  console.log('Stopping all d2 watch processes...')
  for (const proc of watchProcesses.values()) proc.kill()
  for (const entry of svgWatchers.values()) {
    if (entry.timer) clearTimeout(entry.timer)
    entry.close()
  }
  process.exit()
})

const PORT = process.env.PORT || 3002
app.listen(PORT, () => {
  console.log(`D2 watch server running on http://localhost:${PORT}`)
})
