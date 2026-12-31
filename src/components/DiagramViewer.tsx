import { useState, useEffect, useMemo, useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import yaml from 'js-yaml'
import Navigator from './Navigator'
import D2Panel from './D2Panel'
import MermaidPanel from './MermaidPanel'
import MarkdownPanel from './MarkdownPanel'
import ResizablePanels from './ResizablePanels'
import { useIsMobile } from '../hooks/useIsMobile'
import { usePointersYaml } from '../hooks/usePointersYaml'
import { useDiagramTags } from '../hooks/useDiagramTags'
import {
  yamlPathToUrlSegment,
  normalizeToCanonical,
  urlSegmentToCanonical,
  isMermaidPath,
  isMarkdownPath,
  isDiagramPath,
  isDiagramCurrentPath,
  collectAllDiagramEntries,
  splitLayerFromPathname,
} from '../lib/yamlExtract'
import { parseTagFilter, makeMatchesTag } from '../lib/tagFilter'
import { DiagramTheme } from '../hooks/useDiagramTheme'

type YamlValue = string | number | boolean | null | YamlValue[] | { [key: string]: YamlValue }

// Walk a parsed YAML object and return the first diagram path (.d2 or .mmd)
function findFirstDiagramPath(obj: YamlValue): string | null {
  if (typeof obj === 'string') return isDiagramPath(obj) ? obj : null
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findFirstDiagramPath(item)
      if (found) return found
    }
  } else if (obj && typeof obj === 'object') {
    for (const val of Object.values(obj)) {
      const found = findFirstDiagramPath(val)
      if (found) return found
    }
  }
  return null
}

// Find the pointers.yaml path that corresponds to a URL path
function findDiagramPathForUrl(obj: YamlValue, targetUrlPath: string): string | null {
  if (typeof obj === 'string' && isDiagramPath(obj)) {
    if (yamlPathToUrlSegment(obj) === targetUrlPath) return obj
    return null
  }

  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findDiagramPathForUrl(item, targetUrlPath)
      if (found) return found
    }
  } else if (obj && typeof obj === 'object') {
    for (const val of Object.values(obj)) {
      const found = findDiagramPathForUrl(val, targetUrlPath)
      if (found) return found
    }
  }
  return null
}


interface DiagramContent {
  d2Path?: string
  mmdPath?: string
  mdPath?: string
}

const DiagramViewer: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { diagramPathname, pathLayer, pathTheme } = splitLayerFromPathname(location.pathname)
  const [content, setContent] = useState<DiagramContent>({})
  const [loading, setLoading] = useState(true)
  // Mirrors Navigator's own rule (hidden unless ?nav=1) so the first paint has no 25% flash
  const [isYamlCollapsed, setIsYamlCollapsed] = useState(() => searchParams.get('nav') !== '1')
  const isMobile = useIsMobile()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // ── Mobile prev/next diagram arrows (j/k equivalents) ─────────────────────
  // The keyboard handler lives in Navigator, which on mobile is only
  // mounted while the drawer is open — so the cycling logic is replicated
  // here, over the same tag-filtered, existing-diagram list.

  const { yamlData: navYamlData, diagramStatus } = usePointersYaml(isMobile)
  const { tags } = useDiagramTags()
  const tagFilter = useMemo(() => parseTagFilter(searchParams.get('tag')), [searchParams])
  const matchesTag = useMemo(() => makeMatchesTag(tagFilter, tags), [tagFilter, tags])

  // Entries (not just paths) so a diagram referenced from two different pointers.yaml
  // locations is two distinct stops rather than one, matching the Navigator fix.
  const navigable = useMemo(() => {
    return collectAllDiagramEntries(navYamlData).filter(e => {
      if (diagramStatus.get(e.path) === false) return false
      return matchesTag(e.path)
    })
  }, [navYamlData, diagramStatus, matchesTag])

  const goToAdjacentDiagram = useCallback((direction: 1 | -1) => {
    if (navigable.length === 0) return
    const urlPath = diagramPathname === '/' ? '' : diagramPathname.substring(1)
    // Disambiguate "current" by (path, parent) first — see Navigator's keyboard
    // handler for why path alone isn't enough when a diagram has more than one pointer.
    const currentDiagramParent = searchParams.get('diagramParent') || undefined
    let currentIndex = navigable.findIndex(
      e => isDiagramCurrentPath(e.path, urlPath) && e.parent === currentDiagramParent,
    )
    if (currentIndex === -1) {
      currentIndex = navigable.findIndex(e => isDiagramCurrentPath(e.path, urlPath))
    }
    const nextIndex = (currentIndex + direction + navigable.length) % navigable.length
    const next = navigable[nextIndex]
    // Drop params specific to the diagram being left (mirrors Navigator)
    const params = new URLSearchParams(searchParams)
    if (next.parent) params.set('diagramParent', next.parent)
    else params.delete('diagramParent')
    params.delete('layer')
    // Theme (`?theme=`) is a personal display preference, not diagram-specific —
    // it's carried forward in params. The new diagram starts at its own default
    // layer, so no layer segment here.
    navigate({
      pathname: `/${yamlPathToUrlSegment(next.path)}`,
      search: params.toString(),
    })
  }, [navigable, diagramPathname, searchParams, navigate])

  const initialLayerName = pathLayer ?? (searchParams.get('layer') || undefined)

  // Theme lives in `?theme=`. A `/light` or `/dark` path segment is the older
  // form — still what the pre-rendered social-preview pages are served at — so
  // it's read as a fallback and rewritten into the query by the effect below.
  const queryTheme = searchParams.get('theme')
  const initialTheme: DiagramTheme | undefined =
    queryTheme === 'light' || queryTheme === 'dark' ? queryTheme : pathTheme

  // Convert a legacy `/<theme>` path segment into `?theme=`, keeping the layer
  // segment. Replace, so Back doesn't bounce into the old URL and redirect again.
  useEffect(() => {
    if (!pathTheme) return
    const params = new URLSearchParams(searchParams)
    if (!(params.get('theme') === 'light' || params.get('theme') === 'dark')) params.set('theme', pathTheme)
    navigate({
      pathname: `${diagramPathname}${pathLayer ? `/${pathLayer}` : ''}`,
      search: params.toString(),
    }, { replace: true })
  }, [pathTheme, diagramPathname, pathLayer, searchParams, navigate])

  // Writes the layer as a path segment (the canonical, shareable form) and
  // drops any stale `?layer=` so a diagram opened via an old-style link
  // converts over on the first layer change instead of carrying both forms.
  // `?theme=` stays in the query and is preserved as-is.
  const handleLayerChange = useCallback((name: string) => {
    const params = new URLSearchParams(searchParams)
    params.delete('layer')
    navigate({
      pathname: `${diagramPathname}/${name}`,
      search: params.toString(),
    }, { replace: true })
  }, [navigate, diagramPathname, searchParams])

  // Writes theme to `?theme=`. The layer stays a path segment; any legacy
  // theme path segment is dropped.
  const handleThemeChange = useCallback((theme: DiagramTheme) => {
    const params = new URLSearchParams(searchParams)
    params.set('theme', theme)
    navigate({
      pathname: `${diagramPathname}${pathLayer ? `/${pathLayer}` : ''}`,
      search: params.toString(),
    }, { replace: true })
  }, [navigate, diagramPathname, pathLayer, searchParams])

  useEffect(() => {
    const ac = new AbortController()
    const { signal } = ac

    // If at the bare root, load first diagram from pointers.yaml
    if (diagramPathname === '/') {
      fetch('/pointers.yaml', { signal })
        .then((r) => r.text())
        .then((text) => {
          const data = yaml.load(text) as YamlValue
          const firstPath = findFirstDiagramPath(data)
          const urlPath = firstPath ? yamlPathToUrlSegment(firstPath) : null
          if (urlPath) navigate({ pathname: `/${urlPath}`, search: window.location.search }, { replace: true })
          else setLoading(false)
        })
        .catch((err) => { if (err?.name !== 'AbortError') setLoading(false) })
      return () => ac.abort()
    }

    setLoading(true)
    // The pathname (minus any trailing /<layer> segment) is the diagram's
    // repo-relative path
    const urlPath = diagramPathname.substring(1)

    fetch('/pointers.yaml', { signal })
      .then((response) => response.text())
      .then((text) => {
        const data = yaml.load(text) as YamlValue
        const yamlPath = findDiagramPathForUrl(data, urlPath)
        const canonical = yamlPath ? normalizeToCanonical(yamlPath) : urlSegmentToCanonical(urlPath)

        if (isMermaidPath(canonical)) {
          setContent({ mmdPath: canonical })
        } else if (isMarkdownPath(canonical)) {
          setContent({ mdPath: canonical })
        } else {
          setContent({ d2Path: canonical })
        }
        setLoading(false)
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          const canonical = urlSegmentToCanonical(urlPath)
          setContent(
            isMermaidPath(canonical) ? { mmdPath: canonical }
              : isMarkdownPath(canonical) ? { mdPath: canonical }
              : { d2Path: canonical },
          )
          setLoading(false)
        }
      })
    return () => ac.abort()
  }, [diagramPathname, navigate])

  const { d2Path, mmdPath, mdPath } = content

  // Loading only replaces the diagram pane — never early-return around the
  // layout, or Navigator unmounts on every j/k navigation and loses its local
  // state (collapsed flag, search query), leaving a 0-width panel with no
  // expand button.
  const rightPanel = useMemo(() => {
    if (loading) return <div className="loading">Loading diagram...</div>
    if (mdPath) {
      return <MarkdownPanel mdPath={mdPath} initialTheme={initialTheme} onThemeChange={handleThemeChange} />
    }
    return mmdPath ? (
      <MermaidPanel diagramPath={mmdPath} />
    ) : (
      <D2Panel
        diagramPath={d2Path}
        initialLayerName={initialLayerName}
        onLayerChange={handleLayerChange}
        initialTheme={initialTheme}
        onThemeChange={handleThemeChange}
      />
    )
  }, [loading, d2Path, mmdPath, mdPath, initialLayerName, handleLayerChange, initialTheme, handleThemeChange])

  if (isMobile) {
    return (
      <div className="mobile-layout">
        {rightPanel}
        {!isDrawerOpen && (
          <>
            <button
              className="mobile-nav-button mobile-nav-button--menu"
              onClick={() => setIsDrawerOpen(true)}
              title="Open navigator"
              aria-label="Open navigator"
            >
              ☰
            </button>
            {navigable.length > 1 && (
              <>
                <button
                  className="mobile-nav-button mobile-arrow-prev"
                  onClick={() => goToAdjacentDiagram(-1)}
                  title="Previous diagram (k)"
                  aria-label="Previous diagram"
                >
                  ▲
                </button>
                <button
                  className="mobile-nav-button mobile-arrow-next"
                  onClick={() => goToAdjacentDiagram(1)}
                  title="Next diagram (j)"
                  aria-label="Next diagram"
                >
                  ▼
                </button>
              </>
            )}
          </>
        )}
        {isDrawerOpen && (
          <div className="mobile-drawer">
            <Navigator onRequestClose={() => setIsDrawerOpen(false)} />
          </div>
        )}
      </div>
    )
  }

  return (
    <ResizablePanels
      leftPanel={<Navigator onCollapseChange={setIsYamlCollapsed} />}
      rightPanel={rightPanel}
      defaultLeftWidth={25}
      minLeftWidth={0}
      minRightWidth={5}
      forceLeftWidth={isYamlCollapsed ? 0 : undefined}
    />
  )
}

export default DiagramViewer
