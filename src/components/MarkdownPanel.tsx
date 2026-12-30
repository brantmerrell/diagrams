import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import { marked, type Token, type Tokens } from 'marked'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import yaml from 'highlight.js/lib/languages/yaml'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import makefile from 'highlight.js/lib/languages/makefile'
import go from 'highlight.js/lib/languages/go'
import python from 'highlight.js/lib/languages/python'
import CodeView from './CodeView'
import { useDiagramTheme, DiagramTheme } from '../hooks/useDiagramTheme'
import { openLinkAnchorsInNewTab, resolveRelativeDiagramLinks, diagramDirOf } from '../lib/svgLinks'
import { makeThemeToggleable } from '../lib/svgTheme'

// A markdown page whose ```render d2 fences are compiled by the backend
// (POST /api/md/render, cwd = the .md's directory, so `@"./Foo.d2"` resolves
// beside the .md). Prose goes through marked; each fence becomes a <D2Snippet>
// that can flip between the rendered SVG and its source. The snippet is
// compiled exactly as written — nothing is added — so it sets its own vars
// (layout engine, theme, dark-theme-id for the ☾ toggle) like any .d2 file.

const RENDER_D2_LANG = /^render\s+d2\b/

type Segment =
  | { kind: 'html'; html: string }
  | { kind: 'd2'; code: string }

// marked stopped emitting heading ids in v5, so `[x](#x)` links (tables of
// contents) have nothing to land on. Give each heading a GitHub-style slug;
// duplicates get -1, -2 … like GitHub does. `seenSlugs` resets per page.
let seenSlugs = new Map<string, number>()

// Fenced code blocks: highlight when the fence names a known language,
// otherwise leave plain (never auto-detect, it mislabels prose and logs).
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('json', json)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('css', css)
hljs.registerLanguage('go', go)
hljs.registerLanguage('makefile', makefile)
hljs.registerLanguage('python', python)
hljs.registerAliases(['js', 'jsx', 'mjs'], { languageName: 'javascript' })
hljs.registerAliases(['ts', 'tsx'], { languageName: 'typescript' })
hljs.registerAliases(['sh', 'shell', 'zsh'], { languageName: 'bash' })
hljs.registerAliases(['make'], { languageName: 'makefile' })
hljs.registerAliases(['py'], { languageName: 'python' })
hljs.registerAliases(['yml'], { languageName: 'yaml' })
hljs.registerAliases(['html'], { languageName: 'xml' })

const escapeHtml = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

marked.use({
  renderer: {
    code({ text, lang }) {
      const name = (lang ?? '').trim().split(/\s+/)[0]
      const body = name && hljs.getLanguage(name)
        ? hljs.highlight(text, { language: name, ignoreIllegals: true }).value
        : escapeHtml(text)
      return `<pre class="md-code"><code class="hljs${name ? ` language-${escapeHtml(name)}` : ''}">${body}</code></pre>\n`
    },
    heading({ tokens, depth, text }) {
      const base = text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
      const n = seenSlugs.get(base) ?? 0
      seenSlugs.set(base, n + 1)
      const id = n === 0 ? base : `${base}-${n}`
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`
    },
  },
})

function splitMarkdown(src: string, baseDir: string): Segment[] {
  seenSlugs = new Map()
  const tokens = marked.lexer(src)
  const segments: Segment[] = []
  let pending: Token[] = []

  const flush = () => {
    if (pending.length === 0) return
    // marked.parser needs the reference-link table the lexer collected
    const group = Object.assign(pending, { links: tokens.links })
    segments.push({ kind: 'html', html: resolveRelativeDiagramLinks(marked.parser(group), baseDir) })
    pending = []
  }

  for (const token of tokens) {
    if (token.type === 'code' && RENDER_D2_LANG.test((token as Tokens.Code).lang ?? '')) {
      flush()
      segments.push({ kind: 'd2', code: (token as Tokens.Code).text })
    } else {
      pending.push(token)
    }
  }
  flush()
  return segments
}

// ── Static-deploy fallback ───────────────────────────────────────────────────
// GitHub Pages has no /api. scripts/build-markdown.mjs pre-renders every
// snippet to /<page>.md.snippets/<hash>.svg and copies the source to
// /<page>.md.txt. This hash must match snippetHash() in that script.
async function snippetHash(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(code))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

async function renderSnippet(mdPath: string, code: string, signal: AbortSignal): Promise<{ svg?: string; error?: string }> {
  const res = await fetch('/api/md/render', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mdPath, code }),
    signal,
  })
  if (res.ok && res.headers.get('content-type')?.includes('application/json')) return res.json()

  const fallback = await fetch(`/${mdPath}.snippets/${await snippetHash(code)}.svg`, { signal })
  const text = fallback.ok ? await fallback.text() : ''
  if (text.includes('<svg')) return { svg: text }
  return { error: `No pre-rendered diagram for this snippet (${fallback.status}). Was it added after the last deploy?` }
}

// ── One ```render d2 fence ───────────────────────────────────────────────────

const D2Snippet: React.FC<{ code: string; mdPath: string; baseDir: string; version: number }> = ({
  code, mdPath, baseDir, version,
}) => {
  const [mode, setMode] = useState<'rendered' | 'source'>('rendered')
  const [svg, setSvg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const ac = new AbortController()
    renderSnippet(mdPath, code, ac.signal)
      .then(body => {
        if (body.svg) {
          setSvg(makeThemeToggleable(openLinkAnchorsInNewTab(resolveRelativeDiagramLinks(body.svg, baseDir))))
          setError(null)
        } else {
          // Keep the last good render visible under the error, like D2Panel does
          setError(body.error ?? 'Unknown d2 error')
        }
      })
      .catch(err => { if (err?.name !== 'AbortError') setError(String(err)) })
    return () => ac.abort()
  }, [code, mdPath, baseDir, version])

  return (
    <figure className="md-snippet">
      <div className="md-snippet-tabs">
        <button className={`md-tab${mode === 'rendered' ? ' md-tab--active' : ''}`} onClick={() => setMode('rendered')}>
          Diagram
        </button>
        <button className={`md-tab${mode === 'source' ? ' md-tab--active' : ''}`} onClick={() => setMode('source')}>
          Code
        </button>
      </div>
      {mode === 'rendered' ? (
        <>
          {error && <pre className="md-snippet-error">{error}</pre>}
          {svg
            ? <div className="md-snippet-render" dangerouslySetInnerHTML={{ __html: svg }} />
            : !error && <div className="loading">Rendering…</div>}
        </>
      ) : (
        <div className="md-snippet-source">
          <CodeView code={code} />
        </div>
      )}
    </figure>
  )
}

// ── The page ─────────────────────────────────────────────────────────────────

interface MarkdownPanelProps {
  mdPath: string            // canonical, e.g. /wiki/Vyasa.md
  initialTheme?: DiagramTheme
  onThemeChange: (theme: DiagramTheme) => void
}

const MarkdownPanel: React.FC<MarkdownPanelProps> = ({ mdPath, initialTheme, onThemeChange }) => {
  const [source, setSource] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Bumped on every SSE change event — re-fetches the .md and re-renders every
  // snippet, since an imported .d2 can change while the snippet text doesn't.
  const [version, setVersion] = useState(0)
  // True once the source came from the dev backend. On the static deploy it
  // comes from <page>.md.txt and there's no /api/md/events to subscribe to.
  const [hasBackend, setHasBackend] = useState(false)
  const { theme, toggleTheme } = useDiagramTheme(initialTheme, onThemeChange)
  const [searchParams, setSearchParams] = useSearchParams()
  const showCode = searchParams.get('view') === 'code'
  const { hash } = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)
  const serverPath = mdPath.slice(1)
  const baseDir = diagramDirOf(mdPath)

  useEffect(() => {
    const ac = new AbortController()
    const load = async () => {
      let res = await fetch(`/api/md/source/${serverPath}?t=${Date.now()}`, { signal: ac.signal })
      // Static deployment (no backend): build-markdown.mjs publishes /<page>.md.txt
      setHasBackend(res.ok)
      if (!res.ok) res = await fetch(`/${serverPath}.txt?t=${Date.now()}`, { signal: ac.signal })
      if (!res.ok) throw new Error(`${res.status} loading ${mdPath}`)
      return res.text()
    }
    load()
      .then(text => { setSource(text); setError(null) })
      .catch(err => { if (err?.name !== 'AbortError') setError(err.message) })
    return () => ac.abort()
  }, [serverPath, mdPath, version])

  useEffect(() => {
    if (!hasBackend) return
    const es = new EventSource(`/api/md/events/${serverPath}`)
    es.onmessage = e => {
      if (JSON.parse(e.data).type === 'change') setVersion(v => v + 1)
    }
    return () => es.close()
  }, [serverPath, hasBackend])

  const segments = useMemo(() => (source === null ? [] : splitMarkdown(source, baseDir)), [source, baseDir])

  // The scroller is .md-panel, not the window, so the browser doesn't restore
  // scroll on back/forward. Follow the URL hash ourselves: scroll to the
  // heading when there is one, back to the top when it's gone. Keyed on
  // `loaded`, not `source`, so live-reload re-renders don't yank the scroll.
  const loaded = source !== null
  useEffect(() => {
    if (!loaded) return
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView()
    else panelRef.current?.scrollTo({ top: 0 })
  }, [hash, loaded, showCode])

  // Space / Shift+Space / PageUp / PageDown / Up / Down scroll the page wherever focus is. The
  // browser only scrolls the focused scroller, so with focus in the navigator
  // these keys would never reach .md-panel.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const panel = panelRef.current
      const target = e.target as HTMLElement
      // Form fields keep their own keys (typing, picking a search result)
      if (!panel || target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return

      // The source view scrolls inside its own <pre>, not the panel
      const scroller = panel.querySelector(':scope > .code-view') ?? panel
      const page = scroller.clientHeight * 0.9
      let top: number
      if (e.key === ' ') top = e.shiftKey ? -page : page
      else if (e.shiftKey) return
      else if (e.key === 'PageDown') top = page
      else if (e.key === 'PageUp') top = -page
      else if (e.key === 'ArrowDown') top = 40
      else if (e.key === 'ArrowUp') top = -40
      else return

      e.preventDefault()
      // A button left focused by a click would also be pressed by Space
      if (e.key === ' ' && target.tagName === 'BUTTON') target.blur()
      scroller.scrollBy({ top })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const toggleCode = useCallback(() => {
    setSearchParams(prev => {
      const p = new URLSearchParams(prev)
      if (showCode) p.delete('view')
      else p.set('view', 'code')
      return p
    }, { replace: true })
  }, [showCode, setSearchParams])

  if (error) return <div className="diagram-panel"><div className="error">{error}</div></div>
  if (source === null) return <div className="diagram-panel"><div className="loading">Loading…</div></div>

  return (
    <div ref={panelRef} className="diagram-panel md-panel" data-diagram-theme={theme}>
      {showCode ? (
        <CodeView code={source} />
      ) : (
        <article className="md-content">
          {segments.map((seg, i) =>
            seg.kind === 'html'
              ? <div key={i} dangerouslySetInnerHTML={{ __html: seg.html }} />
              : <D2Snippet key={i} code={seg.code} mdPath={serverPath} baseDir={baseDir} version={version} />,
          )}
        </article>
      )}
      <div className="zoom-controls">
        {!showCode && (
          <button
            className="zoom-button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch diagrams to light theme' : 'Switch diagrams to dark theme'}
          >{theme === 'dark' ? '☾' : '☀'}</button>
        )}
        <button
          className={`zoom-button zoom-button--code${showCode ? ' zoom-button--active' : ''}`}
          onClick={toggleCode}
          title={showCode ? 'Show rendered page' : 'Show markdown source'}
        >{'</>'}</button>
      </div>
    </div>
  )
}

export default MarkdownPanel
