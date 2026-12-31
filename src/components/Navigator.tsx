import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import yaml from 'js-yaml'
import Toast from './Toast'
import YamlNavigator from './YamlNavigator'
import TagDots from './TagDots'
import { usePointersYaml } from '../hooks/usePointersYaml'
import { useYamlExpansion, ViewMode } from '../hooks/useYamlExpansion'
import { useDiagramTags } from '../hooks/useDiagramTags'
import {
  containsDiagram,
  extractDiagramContext,
  diagramFilenameFromPathname,
  yamlPathToUrlSegment,
  isDiagramCurrentPath,
  isDiagramPath,
  collectAllDiagramPaths,
  collectAllDiagramEntries,
  splitLayerFromPathname,
  DiagramEntry,
} from '../lib/yamlExtract'
import {
  parseTagFilter,
  serializeTagFilter,
  toggleTag,
  makeMatchesTag,
  tagsForPath,
  UNTAGGED,
} from '../lib/tagFilter'

type YamlValue = string | number | boolean | null | YamlValue[] | { [key: string]: YamlValue }

interface NavigatorProps {
  onCollapseChange?: (collapsed: boolean) => void
  // Drawer mode (mobile): the ◀ button and diagram selection call this instead
  // of collapsing internally, letting the parent unmount the drawer.
  onRequestClose?: () => void
}

// Null out diagram leaves that fail the tag predicate; YamlNavigator's
// containsDiagram filtering then hides any branch left without diagrams.
function pruneByTag(obj: YamlValue, matches: (p: string) => boolean): YamlValue {
  if (typeof obj === 'string') return isDiagramPath(obj) && !matches(obj) ? null : obj
  if (Array.isArray(obj)) return obj.map(item => pruneByTag(item, matches))
  if (obj && typeof obj === 'object') {
    const out: Record<string, YamlValue> = {}
    for (const [k, v] of Object.entries(obj)) out[k] = pruneByTag(v, matches)
    return out
  }
  return obj
}

const Navigator: React.FC<NavigatorProps> = ({ onCollapseChange, onRequestClose }) => {
  const { yamlData, rawYaml, diagramStatus } = usePointersYaml()
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [filteredYamlData, setFilteredYamlData] = useState<YamlValue>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [copyLabel, setCopyLabel] = useState('⎘')
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const lastKeyRef = useRef<{ key: string; time: number } | null>(null)

  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  // The pointers panel is hidden unless the URL asks for it with `?nav=1`, so a
  // shared link opens on the diagram alone. The mobile drawer (onRequestClose)
  // has its own open/close state and is never "collapsed". Like every other
  // param, `nav` rides along through handleDiagramClick's searchParams copy.
  const isPanelCollapsed = !onRequestClose && searchParams.get('nav') !== '1'
  const setIsPanelCollapsed = useCallback((collapsed: boolean | ((prev: boolean) => boolean)) => {
    setSearchParams(prev => {
      const wasCollapsed = prev.get('nav') !== '1'
      const next = typeof collapsed === 'function' ? collapsed(wasCollapsed) : collapsed
      const p = new URLSearchParams(prev)
      if (next) p.delete('nav')
      else p.set('nav', '1')
      return p
    }, { replace: true })
  }, [setSearchParams])
  // Strip any trailing /<layer> path segment before treating the pathname as
  // a diagram path — see splitLayerFromPathname for why that segment exists.
  const { diagramPathname } = splitLayerFromPathname(location.pathname)

  // ── yamlView URL param ────────────────────────────────────────────────────

  const viewMode = (searchParams.get('yamlView') as ViewMode) || 'context'

  const updateViewMode = (m: ViewMode) => {
    const p = new URLSearchParams(searchParams)
    p.set('yamlView', m)
    setSearchParams(p, { replace: true })
  }

  // ── Quality-tag filter (tag URL param) ────────────────────────────────────

  const { vocabulary, tags } = useDiagramTags()
  const tagFilter = useMemo(
    () => parseTagFilter(searchParams.get('tag')),
    [searchParams],
  )

  const updateTagFilter = (next: string[]) => {
    const p = new URLSearchParams(searchParams)
    if (next.length) p.set('tag', serializeTagFilter(next))
    else p.delete('tag')
    setSearchParams(p, { replace: true })
  }

  const matchesTag = useMemo(
    () => makeMatchesTag(tagFilter, tags),
    [tagFilter, tags],
  )

  // Counts are over every diagram referenced by pointers.yaml, independent of the
  // current selection, so chips stay stable as tags are toggled.
  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of collectAllDiagramPaths(yamlData)) {
      const own = tagsForPath(tags, p)
      if (own.length === 0) counts.set(UNTAGGED, (counts.get(UNTAGGED) ?? 0) + 1)
      for (const t of own) counts.set(t, (counts.get(t) ?? 0) + 1)
    }
    return counts
  }, [yamlData, tags])

  // ── Expansion / scroll ────────────────────────────────────────────────────

  // The pathname *is* the diagram's repo-relative path (see yamlExtract's
  // canonical-path notes); the bare root is the landing route.
  const urlPath = diagramPathname === '/'
    ? ''
    : diagramPathname.substring(1)
  const diagramParent = searchParams.get('diagramParent') || undefined
  const tagFilteredYamlData = useMemo(
    () => tagFilter.length ? pruneByTag(yamlData, matchesTag) : yamlData,
    [yamlData, tagFilter, matchesTag],
  )
  const { expandedSections, toggleSection, yamlTreeRef } =
    useYamlExpansion(tagFilteredYamlData, urlPath, viewMode, diagramStatus, diagramParent)

  // ── Focused view: filter YAML to only the active diagram's subtree ────────

  useEffect(() => {
    if (viewMode !== 'focused' || !rawYaml) return
    const filename = diagramFilenameFromPathname(diagramPathname)
    if (!filename) { setFilteredYamlData(null); return }
    const extracted = extractDiagramContext(rawYaml, filename)
    setFilteredYamlData(extracted ? yaml.load(extracted) as YamlValue : null)
  }, [diagramPathname, rawYaml, viewMode])

  // ── Search ────────────────────────────────────────────────────────────────

  // Tag filter applies here too, so search results and j/k/g/G navigation
  // only cover diagrams carrying the selected tag.
  const allDiagramPaths = useMemo(
    () => collectAllDiagramPaths(yamlData).filter(matchesTag),
    [yamlData, matchesTag],
  )

  // Entry (not just path) form for keyboard nav: keeps the same diagram referenced from
  // two different pointers.yaml locations as two distinct stops instead of collapsing
  // the second one away, while still letting "current" be found unambiguously via parent.
  const allDiagramEntries = useMemo(
    () => collectAllDiagramEntries(yamlData).filter(e => matchesTag(e.path)),
    [yamlData, matchesTag],
  )

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return null
    return allDiagramPaths.filter(p => {
      const filename = yamlPathToUrlSegment(p).split('/').pop() ?? ''
      return filename.toLowerCase().includes(q)
    })
  }, [searchQuery, allDiagramPaths])

  useEffect(() => { setHighlightedIndex(0) }, [searchResults])

  // ── Navigation ────────────────────────────────────────────────────────────

  // `source` distinguishes an explicit click/selection (where landing on the diagram
  // already open is worth a toast) from j/k/gg/G keyboard navigation, which must be able
  // to move between two entries that share a diagram path but differ only by parent.
  const handleDiagramClick = useCallback((diagramPath: string, parentPath?: string, source: 'click' | 'keyboard' = 'click') => {
    setToastMessage(null)

    const bareTargetPath = `/${yamlPathToUrlSegment(diagramPath)}`
    // Theme (`?theme=`) is a personal display preference, not diagram-specific;
    // it rides along in searchParams below.
    const targetPath = bareTargetPath
    const currentDiagramParent = searchParams.get('diagramParent') || undefined
    if (diagramPathname === bareTargetPath && parentPath === currentDiagramParent) {
      // In drawer mode, tapping the current diagram just closes the drawer to show it
      if (source === 'click') {
        if (onRequestClose) onRequestClose()
        else setToastMessage('Already viewing this diagram')
      }
      return
    }

    // Prepare search params, preserving yamlView and adding diagramParent if provided.
    // Drop 'layer' too — it's specific to the diagram being left and would otherwise
    // mislabel the new diagram's default view if it happens to share a layer name.
    const params = new URLSearchParams(searchParams)
    if (parentPath) {
      params.set('diagramParent', parentPath)
    } else {
      params.delete('diagramParent')
    }
    params.delete('layer')

    // Don't suppress scroll - user is clicking from navigator, the diagram
    // may not be visible yet and needs to be scrolled into view
    navigate({ pathname: targetPath, search: params.toString() })
    onRequestClose?.()
  }, [diagramPathname, searchParams, navigate, onRequestClose])

  // While the search input is focused, up/down pick a result and Enter opens it —
  // instead of the global j/k/g/G handler below, which bails on focused inputs.
  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      setSearchQuery('')
      e.currentTarget.blur()
      return
    }
    if (!searchResults || searchResults.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(i => (i + 1) % searchResults.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(i => (i - 1 + searchResults.length) % searchResults.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const path = searchResults[Math.min(highlightedIndex, searchResults.length - 1)]
      if (diagramStatus.get(path) !== false) handleDiagramClick(path)
    }
  }, [searchResults, highlightedIndex, diagramStatus, handleDiagramClick])

  // ── Keyboard navigation (j / k / gg / G / / / N) ─────────────────────────

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Any key other than 'g' breaks a pending gg sequence, even keys the rest
      // of this handler ignores or when focus is inside an input.
      if (e.key !== 'g') lastKeyRef.current = null

      if (!['j', 'k', 'g', 'G', '/', 'N'].includes(e.key)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return

      if (e.key === '/') {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        return
      }

      // N toggles the panel (after vim's :NERDTreeToggle). In the mobile drawer
      // it just closes, since this handler only exists while the drawer is open.
      if (e.key === 'N') {
        e.preventDefault()
        if (onRequestClose) { onRequestClose(); return }
        setIsPanelCollapsed(prev => !prev)
        return
      }

      // Search results are plain paths (no parent tracking); give them undefined
      // parent so they fall back to the old path-only "current" match below.
      const navigable: DiagramEntry[] = (searchResults !== null
        ? searchResults.map(path => ({ path }))
        : allDiagramEntries
      ).filter(e => diagramStatus.get(e.path) !== false)
      if (navigable.length === 0) return

      if (e.key === 'g') {
        const now = Date.now()
        if (lastKeyRef.current?.key === 'g' && now - lastKeyRef.current.time < 500) {
          lastKeyRef.current = null
          e.preventDefault()
          handleDiagramClick(navigable[0].path, navigable[0].parent, 'keyboard')
        } else {
          lastKeyRef.current = { key: 'g', time: now }
        }
        return
      }

      if (e.key === 'G') {
        e.preventDefault()
        const last = navigable[navigable.length - 1]
        handleDiagramClick(last.path, last.parent, 'keyboard')
        return
      }

      // Disambiguate "current" by (path, parent) first — two entries can share a path
      // when the same diagram is pointed to from more than one pointers.yaml location.
      // Fall back to a path-only match for entries with no parent (search results, or
      // landing here without ever having clicked through the tree).
      const currentDiagramParent = searchParams.get('diagramParent') || undefined
      let currentIndex = navigable.findIndex(
        e => isDiagramCurrentPath(e.path, urlPath) && e.parent === currentDiagramParent,
      )
      if (currentIndex === -1) {
        currentIndex = navigable.findIndex(e => isDiagramCurrentPath(e.path, urlPath))
      }
      const nextIndex = e.key === 'j'
        ? (currentIndex + 1) % navigable.length
        : (currentIndex - 1 + navigable.length) % navigable.length

      e.preventDefault()
      handleDiagramClick(navigable[nextIndex].path, navigable[nextIndex].parent, 'keyboard')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchResults, allDiagramEntries, diagramStatus, urlPath, searchParams, handleDiagramClick, onRequestClose, setIsPanelCollapsed])

  // Report collapse changes from every source (button or N key) to the parent,
  // which forces the panel width to 0 while collapsed.
  useEffect(() => { onCollapseChange?.(isPanelCollapsed) }, [isPanelCollapsed, onCollapseChange])

  // ── Tree data (view mode + tag filter applied) ────────────────────────────

  const treeData = useMemo(() => {
    if (viewMode !== 'focused') return tagFilteredYamlData
    return tagFilter.length ? pruneByTag(filteredYamlData, matchesTag) : filteredYamlData
  }, [viewMode, filteredYamlData, tagFilteredYamlData, tagFilter, matchesTag])

  // ── Copy helpers ──────────────────────────────────────────────────────────

  // Build a YAML-serialisable snapshot of what is currently expanded
  const buildVisibleYaml = (obj: YamlValue, path = ''): YamlValue => {
    if (!obj || typeof obj !== 'object') return obj
    if (Array.isArray(obj)) {
      return obj
        .filter(item => containsDiagram(item))
        .map(item => (item && typeof item === 'object' ? buildVisibleYaml(item, path) : item))
    }
    const result: Record<string, YamlValue> = {}
    for (const [key, value] of Object.entries(obj)) {
      if (!containsDiagram(value)) continue
      const currentPath = path ? `${path}.${key}` : key
      const hasChildren = value && typeof value === 'object'
      result[key] = hasChildren && !expandedSections.has(currentPath)
        ? {}
        : buildVisibleYaml(value, currentPath)
    }
    return result
  }

  const handleCopyVisible = () => {
    const text = yaml.dump(buildVisibleYaml(treeData), { indent: 2 })
    navigator.clipboard.writeText(text)
      .then(() => { setCopyLabel('✓'); setTimeout(() => setCopyLabel('⎘'), 2000) })
      .catch(() => { setCopyLabel('✗'); setTimeout(() => setCopyLabel('⎘'), 2000) })
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (!yamlData) {
    return <div className="yaml-panel">Loading pointers...</div>
  }

  return (
    <>
      <div className={`yaml-panel ${isPanelCollapsed ? 'collapsed' : ''}`}>
        <div className="yaml-header">
          <h3>Pointers</h3>
          <select
            className="view-mode-select"
            value={viewMode}
            onChange={e => updateViewMode(e.target.value as ViewMode)}
            title="Choose view mode"
          >
            <option value="full">Full</option>
            <option value="context">Context</option>
            <option value="focused">Focused</option>
          </select>
          <button
            className="copy-yaml-button"
            onClick={handleCopyVisible}
            title="Copy visible YAML to clipboard"
          >
            {copyLabel}
          </button>
          <button
            className="collapse-button"
            onClick={() => {
              if (onRequestClose) { onRequestClose(); return }
              setIsPanelCollapsed(true)
            }}
            title={onRequestClose ? 'Close navigator (N)' : 'Collapse panel (N)'}
          >
            ◀
          </button>
        </div>

        <div className="pointers-search-bar">
          <input
            ref={searchInputRef}
            type="text"
            className="pointers-search-input"
            placeholder="Search diagrams…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            spellCheck={false}
          />
          {searchQuery && (
            <button
              className="pointers-search-clear"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {vocabulary.length > 0 && (
          <div className="tag-filter-bar" role="group" aria-label="Filter diagrams by quality tag">
            <span className="tag-filter-label">tags</span>
            {[...vocabulary, UNTAGGED].map(t => {
              const active = tagFilter.includes(t)
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  className={`tag-chip tag-chip--${t}${active ? ' tag-chip--active' : ''}`}
                  onClick={() => updateTagFilter(toggleTag(tagFilter, t, vocabulary))}
                  title={`${active ? 'Remove' : 'Add'} "${t}" (${tagCounts.get(t) ?? 0} diagrams${t === UNTAGGED ? ' with no quality tag' : ''})`}
                >
                  {t}
                  <span className="tag-chip-count">{tagCounts.get(t) ?? 0}</span>
                </button>
              )
            })}
            {tagFilter.length > 0 && (
              <button
                type="button"
                className="tag-filter-clear"
                onClick={() => updateTagFilter([])}
                title="Clear tag filter"
              >
                ✕
              </button>
            )}
          </div>
        )}

        <div className="yaml-tree" ref={yamlTreeRef}>
          {searchResults !== null ? (
            <div className="pointers-search-results">
              {searchResults.length === 0 ? (
                <div className="pointers-search-empty">No diagrams match "{searchQuery}"</div>
              ) : searchResults.map((path, i) => {
                const urlSeg = yamlPathToUrlSegment(path)
                const exists = diagramStatus.get(path)
                const isCurrent = isDiagramCurrentPath(path, urlPath)
                return (
                  <div
                    key={`${i}:${path}`}
                    className={[
                      'pointers-search-result',
                      isCurrent ? 'yaml-diagram-current' : '',
                      exists === false ? 'yaml-diagram-not-found' : '',
                      exists !== false ? 'yaml-diagram-link' : '',
                      i === highlightedIndex ? 'pointers-search-result-highlighted' : '',
                    ].join(' ').trim()}
                    onClick={() => exists !== false && handleDiagramClick(path)}
                    title={exists === false ? 'Diagram not found' : urlSeg}
                  >
                    <span className="pointers-search-result-text">
                      {urlSeg}
                      {exists === false && ' ⚠️'}
                    </span>
                    <TagDots tags={tagsForPath(tags, path)} />
                  </div>
                )
              })}
            </div>
          ) : tagFilter.length > 0 && !containsDiagram(treeData) ? (
            <div className="pointers-search-empty">No diagrams {tagFilter.map(t => t === UNTAGGED ? 'without a tag' : `tagged "${t}"`).join(' or ')}</div>
          ) : (
            <YamlNavigator
              data={treeData}
              expandedSections={expandedSections}
              diagramStatus={diagramStatus}
              diagramTags={tags}
              urlPath={urlPath}
              onDiagramClick={handleDiagramClick}
              onToggleSection={toggleSection}
            />
          )}
        </div>

        {toastMessage && (
          <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
        )}
      </div>

      {isPanelCollapsed && (
        <button
          className="expand-floating-button"
          onClick={() => setIsPanelCollapsed(false)}
          title="Expand pointers panel (N)"
        >
          ▶
        </button>
      )}
    </>
  )
}

export default Navigator
