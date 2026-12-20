// d2fix checks and fixes D2 diagram sources under a repo root.
//
// Rules (only applied to nodes; edges and underscore-prefixed IDs such as
// `_link` or `_quality` are never touched):
//
//  1. An edge endpoint with no declaration anywhere in its scope is declared
//     with a generated label (d2oracle.Set, so placement and scope are d2's).
//  2. A node written as `foo: Foo` becomes
//     foo: {
//       label: Foo
//     }
//     and `foo: Foo {shape: circle}` gets the same block with the other
//     entries kept after the label.
//  3. A bare `bar`, or a map without a label, gets `label:` generated from the
//     id: split on `_`, `-` and camelCase, then capitalise each word.
//
// Any other difference from `d2 fmt` output is reported as a format change.
//
// Usage (from tools/d2fix):  go run . [-fix] <repo root>
// Without -fix, the exit status is 1 when any file would change.
package main

import (
	"bytes"
	"flag"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"unicode"

	"github.com/d2lang/d2/d2ast"
	"github.com/d2lang/d2/d2compiler"
	"github.com/d2lang/d2/d2format"
	"github.com/d2lang/d2/d2graph"
	"github.com/d2lang/d2/d2oracle"
	"github.com/d2lang/d2/d2parser"
)

// Keys that configure a node rather than declare one (kept in sync with scripts/report.mjs).
var reserved = map[string]bool{
	"label": true, "shape": true, "style": true, "class": true, "icon": true,
	"tooltip": true, "link": true, "near": true, "direction": true, "width": true,
	"height": true, "constraint": true, "desc": true, "source-arrowhead": true,
	"target-arrowhead": true, "font": true, "font-size": true, "font-color": true,
	"opacity": true, "stroke": true, "fill": true, "stroke-width": true,
	"stroke-dash": true, "border-radius": true, "shadow": true, "3d": true,
	"multiple": true, "animated": true, "double-border": true, "bold": true,
	"italic": true, "underline": true, "label-position": true, "icon-position": true,
	"grid-rows": true, "grid-columns": true, "grid-gap": true, "vertical-gap": true,
	"horizontal-gap": true, "text-transform": true, "fill-pattern": true, "root": true,
	"vars": true, "classes": true, "imports": true, "layers": true, "scenarios": true,
	"steps": true, "d2-config": true,
}

var skipDirs = map[string]bool{
	"node_modules": true, "dist": true, ".git": true, ".github": true, "icons": true,
	"scripts": true, "src": true, "public": true,
}

// libImport matches `classes: @"x"` and `vars: @"x"`: the imported file is a
// library of class or var definitions, not a diagram, so it is never rewritten.
// spreadImport matches `...@"x"`: the imported diagram's objects land in the
// importing file, so a class label defined downstream can override a generated one.
var spreadImport = regexp.MustCompile(`\.\.\.@"([^"]+)"`)

// spreadTargets are the files named by a spread import, set once by main.
var spreadTargets = map[string]bool{}

var libImport = regexp.MustCompile(`(?:classes|vars)\s*:\s*@"([^"]+)"`)

var plainLabel = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9 ]*$`)

// generateLabel turns an id into a display label: `api_gateway`, `api-gateway`,
// `apiGateway` and `API_GATEWAY` become "Api Gateway", "Api Gateway", "Api Gateway"
// and "API GATEWAY" respectively (an all-caps word is kept as written).
func generateLabel(id string) string {
	var words []string
	var cur []rune
	flush := func() {
		if len(cur) > 0 {
			words = append(words, string(cur))
			cur = nil
		}
	}
	rs := []rune(id)
	for i, r := range rs {
		if r == '_' || r == '-' || r == ' ' {
			flush()
			continue
		}
		if i > 0 && len(cur) > 0 {
			prev := rs[i-1]
			nextLower := i+1 < len(rs) && unicode.IsLower(rs[i+1])
			if (unicode.IsLower(prev) || unicode.IsDigit(prev)) && unicode.IsUpper(r) {
				flush()
			} else if unicode.IsUpper(prev) && unicode.IsUpper(r) && nextLower {
				flush()
			}
		}
		cur = append(cur, r)
	}
	flush()
	for i, w := range words {
		if strings.ToUpper(w) == w {
			continue
		}
		r := []rune(w)
		r[0] = unicode.ToUpper(r[0])
		words[i] = string(r)
	}
	if len(words) == 0 {
		return id
	}
	return strings.Join(words, " ")
}

// labelValue renders a generated label as D2 source: bare when it is plain,
// quoted otherwise.
func labelValue(text string) string {
	if plainLabel.MatchString(text) {
		return text
	}
	return `"` + strings.ReplaceAll(strings.ReplaceAll(text, `\`, `\\`), `"`, `\"`) + `"`
}

// parseEntry builds a `label: <value>` map entry from D2 source.
func parseEntry(src string) (*d2ast.Key, error) {
	m, err := d2parser.Parse("", strings.NewReader(src), nil)
	if err != nil {
		return nil, err
	}
	if len(m.Nodes) != 1 || m.Nodes[0].MapKey == nil {
		return nil, fmt.Errorf("cannot parse %q", src)
	}
	return m.Nodes[0].MapKey, nil
}

// lineRange gives a node a source span. d2format decides whether a map prints
// on one line or many from its Range, and decides blank lines between siblings
// from their line numbers, so new nodes need the line of the node they belong to.
func lineRange(start, end int) d2ast.Range {
	return d2ast.Range{
		// Column 1 keeps a block on line 0 from reading as the file's own map (IsFileMap).
		Start: d2ast.Position{Line: start, Column: 1, Byte: -1},
		End:   d2ast.Position{Line: end, Byte: -1},
	}
}

// keyName returns the single-segment name of a key, or "" for dotted or edge keys.
func keyName(mk *d2ast.Key) string {
	if mk.Key == nil || len(mk.Edges) > 0 || len(mk.Key.Path) != 1 {
		return ""
	}
	return mk.Key.Path[0].ScalarString()
}

// labelKeyName returns X for a dotted `X.label` entry, or "".
func labelKeyName(mk *d2ast.Key) string {
	if mk.Key == nil || len(mk.Edges) > 0 || len(mk.Key.Path) != 2 {
		return ""
	}
	if mk.Key.Path[1].ScalarString() != "label" {
		return ""
	}
	return mk.Key.Path[0].ScalarString()
}

// labelEdge expands an edge's label into a map: `a -> b: text` becomes
// `a -> b: {label: text}`, and one-line edge maps become blocks.
func labelEdge(mk *d2ast.Key, line int, st *stats) {
	if mk.EdgeKey != nil || mk.EdgeIndex != nil {
		return
	}
	v := &mk.Value
	if v.BlockString != nil || isPlaceholder(v) || v.Null != nil || v.Suspension != nil || v.Array != nil || v.Import != nil {
		return
	}
	if mk.Primary.Unbox() != nil && strings.HasPrefix(mk.Primary.Unbox().ScalarString(), "D2FIXBLOCK") {
		return
	}
	switch {
	case mk.Primary.Unbox() != nil:
		prim := d2ast.MakeValueBox(mk.Primary.Unbox())
		mk.Primary = d2ast.ScalarBox{}
		if v.Map != nil {
			if !hasLabelEntry(v.Map) {
				prepend(v.Map, entry(line, labelBox(), prim))
			}
			openMap(v.Map, line)
		} else {
			mk.Value = d2ast.ValueBox{Map: blockMap(line, entry(line, labelBox(), prim))}
		}
		st.edges++
	case v.Map != nil:
		openMap(v.Map, line)
	case v.Unbox() != nil:
		*v = d2ast.ValueBox{Map: blockMap(line, entry(line, labelBox(), *v))}
		st.edges++
	}
}

// Default classes: every node without a class gets generic_node, every edge
// without a class gets generic_edge.
const (
	defaultNodeClass = "generic_node"
	defaultEdgeClass = "generic_edge"
	textGlob         = "**.style.text-transform"
)

func classEntry(line int, class string) (*d2ast.Key, error) {
	parsed, err := parseEntry("class: " + class)
	if err != nil {
		return nil, err
	}
	return entry(line, classBox(), parsed.Value), nil
}

// classBox is the `class` path element used when building entries by hand.
func classBox() *d2ast.StringBox {
	m, _ := d2parser.Parse("", strings.NewReader("class: x"), nil)
	return m.Nodes[0].MapKey.Key.Path[0]
}

// classMap adds the default node class to unclassed nodes and the default edge
// class to unclassed edges, recursively.
func classMap(m *d2ast.Map, st *stats, bp, prefix string) {
	for i := range m.Nodes {
		mk := m.Nodes[i].MapKey
		if mk == nil {
			continue
		}
		line := mk.Range.Start.Line
		if len(mk.Edges) > 0 {
			classEdge(mk, line, st)
			continue
		}
		name := keyName(mk)
		if name == "" || strings.HasPrefix(name, "_") || reserved[name] {
			if boardKeys[name] && mk.Value.Map != nil {
				for j := range mk.Value.Map.Nodes {
					if child := mk.Value.Map.Nodes[j].MapKey; child != nil && child.Value.Map != nil {
						classMap(child.Value.Map, st, keyName(child), "")
					}
				}
			}
			continue
		}
		if strings.ContainsAny(name, "*&") {
			continue
		}
		absID := prefix + name
		if mk.Primary.Unbox() != nil && strings.HasPrefix(mk.Primary.Unbox().ScalarString(), "D2FIXBLOCK") {
			continue
		}
		v := &mk.Value
		if v.BlockString != nil || isPlaceholder(v) || v.Null != nil || v.Suspension != nil || v.Array != nil || v.Import != nil {
			continue
		}
		if v.Map != nil {
			if !hasClass(v.Map) && !st.classed[bp+"::"+absID] {
				if e, err := classEntry(line, defaultNodeClass); err == nil {
					prepend(v.Map, e)
					openMap(v.Map, line)
				}
			}
			classMap(v.Map, st, bp, absID+".")
			continue
		}
		if v.Unbox() == nil && mk.Primary.Unbox() == nil && !st.classed[bp+"::"+absID] {
			if e, err := classEntry(line, defaultNodeClass); err == nil {
				v.Map = blockMap(line, e)
			}
		}
	}
}

// classEdge adds the default edge class to an edge that has none.
func classEdge(mk *d2ast.Key, line int, st *stats) {
	if mk.EdgeKey != nil || mk.EdgeIndex != nil {
		return
	}
	v := &mk.Value
	if v.BlockString != nil || isPlaceholder(v) || v.Null != nil || v.Suspension != nil || v.Array != nil || v.Import != nil {
		return
	}
	if mk.Primary.Unbox() != nil {
		return
	}
	if v.Map != nil {
		if !hasClass(v.Map) {
			if e, err := classEntry(line, defaultEdgeClass); err == nil {
				prepend(v.Map, e)
				openMap(v.Map, line)
			}
		}
		return
	}
	if v.Unbox() == nil {
		if e, err := classEntry(line, defaultEdgeClass); err == nil {
			v.Map = blockMap(line, e)
		}
	}
}

// bracketClasses wraps a single class name in square brackets, so `class: x`
// becomes `class: [x]`. Inheritance-friendly form; existing lists are kept.
func bracketClasses(m *d2ast.Map) {
	for i := range m.Nodes {
		mk := m.Nodes[i].MapKey
		if mk == nil {
			continue
		}
		// Filter selectors (`&class: x`) are left alone: d2 v0.9 panics when
		// their value is a list.
		if mk.Ampersand || mk.NotAmpersand {
			continue
		}
		if mk.Key != nil && len(mk.Key.Path) > 0 && mk.Key.Path[len(mk.Key.Path)-1].ScalarString() == "class" && len(mk.Edges) == 0 {
			v := &mk.Value
			var item d2ast.ArrayNodeBox
			switch {
			case v.UnquotedString != nil:
				item.UnquotedString = v.UnquotedString
			case v.DoubleQuotedString != nil:
				item.DoubleQuotedString = v.DoubleQuotedString
			case v.SingleQuotedString != nil:
				item.SingleQuotedString = v.SingleQuotedString
			}
			if item != (d2ast.ArrayNodeBox{}) {
				*v = d2ast.ValueBox{Array: &d2ast.Array{Nodes: []d2ast.ArrayNodeBox{item}}}
			}
		}
		if mk.Value.Map != nil {
			bracketClasses(mk.Value.Map)
		}
	}
}

// ensureTextGlob puts `**.style.text-transform: none` at the top of a diagram
// that lacks it, so base-level nodes never show the theme's capitalisation.
func ensureTextGlob(m *d2ast.Map) {
	for _, n := range m.Nodes {
		if n.MapKey == nil || n.MapKey.Key == nil {
			continue
		}
		var parts []string
		for _, sb := range n.MapKey.Key.Path {
			parts = append(parts, sb.ScalarString())
		}
		if strings.Join(parts, ".") == textGlob {
			return
		}
	}
	if e, err := parseEntry(textGlob + ": none"); err == nil {
		m.Nodes = append([]d2ast.MapNodeBox{{MapKey: e}}, m.Nodes...)
	}
}

// hasClass reports whether a map sets `class:`. A class can supply a label, and
// that label would be overridden by a generated one, so classed nodes are not
// given generated labels (explicit labels are still converted to block form).
func hasClass(m *d2ast.Map) bool {
	for _, n := range m.Nodes {
		if n.MapKey != nil && keyName(n.MapKey) == "class" {
			return true
		}
	}
	return false
}

func hasLabelEntry(m *d2ast.Map) bool {
	for _, n := range m.Nodes {
		if n.MapKey != nil && keyName(n.MapKey) == "label" {
			return true
		}
	}
	return false
}

// isPlaceholder reports whether v is a block-string placeholder from protectBlocks.
func isPlaceholder(v *d2ast.ValueBox) bool {
	return v.UnquotedString != nil && strings.HasPrefix(v.UnquotedString.ScalarString(), "D2FIXBLOCK")
}

// stableFormat prints the AST and reparses and reprints until the text stops
// changing: d2format is not a fixed point on every input (blank-line rules),
// and a check must not report a file that the fix has already written.
func stableFormat(ast *d2ast.Map) string {
	out := d2format.Format(ast)
	for i := 0; i < 4; i++ {
		reparsed, err := d2parser.Parse("", strings.NewReader(out), nil)
		if err != nil {
			break
		}
		next := d2format.Format(reparsed)
		if next == out {
			break
		}
		out = next
	}
	return out
}

func blockPlaceholder(i int) string {
	return fmt.Sprintf("D2FIXBLOCK%dX", i)
}

// protectBlocks replaces every block-string value in m (recursively) with a
// placeholder and records the original source text of each block in order.
func protectBlocks(m *d2ast.Map, src []byte, blocks *[]string) {
	for i := range m.Nodes {
		mk := m.Nodes[i].MapKey
		if mk == nil {
			continue
		}
		// A block can be the value (`foo: |md ...|`) or, when a map follows it,
		// the primary scalar (`foo: |md ...| {class: x}`).
		if bs, ok := mk.Value.Unbox().(*d2ast.BlockString); ok {
			*blocks = append(*blocks, string(src[bs.Range.Start.Byte:bs.Range.End.Byte]))
			ph, err := parseEntry("x: " + blockPlaceholder(len(*blocks)-1))
			if err != nil {
				panic(err)
			}
			mk.Value = ph.Value
			continue
		}
		if bs, ok := mk.Primary.Unbox().(*d2ast.BlockString); ok {
			*blocks = append(*blocks, string(src[bs.Range.Start.Byte:bs.Range.End.Byte]))
			ph, err := parseEntry("x: " + blockPlaceholder(len(*blocks)-1))
			if err != nil {
				panic(err)
			}
			mk.Primary = ph.Value.ScalarBox()
			continue
		}
		if mk.Value.Map != nil {
			protectBlocks(mk.Value.Map, src, blocks)
		}
	}
}

// labelBox is the `label` path element used when building entries by hand.
func labelBox() *d2ast.StringBox {
	m, _ := d2parser.Parse("", strings.NewReader("label: x"), nil)
	return m.Nodes[0].MapKey.Key.Path[0]
}

// entry builds `key: value` on the given source line.
func entry(line int, key *d2ast.StringBox, val d2ast.ValueBox) *d2ast.Key {
	return &d2ast.Key{
		Range: lineRange(line, line),
		Key:   &d2ast.KeyPath{Path: []*d2ast.StringBox{key}},
		Value: val,
	}
}

// labelEntry builds `label: <generated>` on the given line.
func labelEntry(line int, text string) (*d2ast.Key, error) {
	parsed, err := parseEntry("label: " + labelValue(text))
	if err != nil {
		return nil, err
	}
	return entry(line, labelBox(), parsed.Value), nil
}

// blockMap is a map that prints as a block: `{` on the node's line, entries
// below it, `}` after.
func blockMap(line int, entries ...*d2ast.Key) *d2ast.Map {
	m := &d2ast.Map{Range: lineRange(line, line+1)}
	for _, e := range entries {
		m.Nodes = append(m.Nodes, d2ast.MapNodeBox{MapKey: e})
	}
	return m
}

// openMap makes a one-line map print as a block.
func openMap(m *d2ast.Map, line int) {
	if m.Range.OneLine() {
		m.Range = lineRange(line, line+1)
	}
}

func appendEntry(m *d2ast.Map, e *d2ast.Key) {
	m.Nodes = append(m.Nodes, d2ast.MapNodeBox{MapKey: e})
}

func prepend(m *d2ast.Map, e *d2ast.Key) {
	m.Nodes = append([]d2ast.MapNodeBox{{MapKey: e}}, m.Nodes...)
}

type stats struct {
	declared, generated, converted, dotted, edges int
	// spreadTarget: this file spreads another file or is spread into one, so
	// a class label from either side may apply; its classed nodes get no
	// generated label.
	spreadTarget bool
	// created maps each `X.label` entry written by the declaration step to X,
	// so it can be moved above the first edge that uses X.
	created map[*d2ast.Key]string
	// declaredIDs are the ids the declaration step wrote, in any board.
	declaredIDs map[string]bool
	// classed holds "board::id" for objects that already have a class (possibly
	// from an import), so the default node class is not added over them.
	classed map[string]bool
	// labelled holds "board::id" for objects whose compiled label is not
	// their id: labelled by a class, an import or an explicit label.
	labelled map[string]bool
}

// collectClassed records every object that has at least one class.
func collectClassed(g *d2graph.Graph, bp string, out map[string]bool) {
	for _, o := range g.Objects {
		if len(o.Attributes.Classes) > 0 {
			out[bp+"::"+o.AbsID()] = true
		}
	}
	for _, boards := range [][]*d2graph.Graph{g.Layers, g.Scenarios, g.Steps} {
		for _, b := range boards {
			collectClassed(b, b.Name, out)
		}
	}
}

// collectLabelled records every object whose compiled label differs from its id.
func collectLabelled(g *d2graph.Graph, bp string, out map[string]bool) {
	for _, o := range g.Objects {
		id := o.AbsID()
		if o.Label.Value != "" && o.Label.Value != defaultLabel(id) {
			out[bp+"::"+id] = true
		}
	}
	for _, boards := range [][]*d2graph.Graph{g.Layers, g.Scenarios, g.Steps} {
		for _, b := range boards {
			collectLabelled(b, b.Name, out)
		}
	}
}

// defaultLabel is the label d2 gives a node that has none: its last path segment.
func defaultLabel(id string) string {
	if i := strings.LastIndexAny(id, ".]"); i >= 0 {
		return id[i+1:]
	}
	return id
}

var boardKeys = map[string]bool{"layers": true, "scenarios": true, "steps": true}

// hoistDeclarations moves each node declared by the declaration step to just
// above the first edge in m that uses it, so `foo -> bar` is preceded by the
// declarations of foo and bar.
func hoistDeclarations(m *d2ast.Map, st *stats) {
	for i := 0; i < len(m.Nodes); i++ {
		mk := m.Nodes[i].MapKey
		name, ok := st.created[mk]
		if mk == nil || !ok {
			continue
		}
		for j := 0; j < i; j++ {
			if edgeUses(m.Nodes[j].MapKey, name) {
				moved := m.Nodes[i]
				// Sit on the edge's line so d2format adds no blank line before it.
				moved.MapKey.Range = lineRange(m.Nodes[j].MapKey.Range.Start.Line, m.Nodes[j].MapKey.Range.Start.Line)
				copy(m.Nodes[j+1:i+1], m.Nodes[j:i])
				m.Nodes[j] = moved
				break
			}
		}
	}
}

// edgeUses reports whether mk is an edge statement with name as an endpoint.
func edgeUses(mk *d2ast.Key, name string) bool {
	if mk == nil {
		return false
	}
	for _, e := range mk.Edges {
		for _, p := range []*d2ast.KeyPath{e.Src, e.Dst} {
			if p != nil && len(p.Path) > 0 && p.Path[0].ScalarString() == name {
				return true
			}
		}
	}
	return false
}

// labelMap applies rules 2 and 3 to every node in m, recursively.
func labelMap(m *d2ast.Map, st *stats, bp, prefix string) {
	defer hoistDeclarations(m, st)
	for i := range m.Nodes {
		mk := m.Nodes[i].MapKey
		if mk == nil {
			continue
		}
		line := mk.Range.Start.Line

		// `X.label: value` (written by the declaration step) becomes `X: {label: value}`.
		if x := labelKeyName(mk); x != "" && !strings.HasPrefix(x, "_") {
			val := mk.Value
			mk.Key.Path = mk.Key.Path[:1]
			mk.Value = d2ast.ValueBox{Map: blockMap(line, entry(line, labelBox(), val))}
			st.dotted++
			if st.declaredIDs[x] {
				st.created[mk] = x
			}
			continue
		}

		if len(mk.Edges) > 0 {
			labelEdge(mk, line, st)
			continue
		}

		name := keyName(mk)
		if name == "" || strings.HasPrefix(name, "_") || reserved[name] {
			if boardKeys[name] && mk.Value.Map != nil {
				for j := range mk.Value.Map.Nodes {
					if child := mk.Value.Map.Nodes[j].MapKey; child != nil && child.Value.Map != nil {
						labelMap(child.Value.Map, st, keyName(child), "")
					}
				}
			}
			continue
		}
		// Glob and filter keys (`*`, `**.style...`, `&tag`) select nodes; they
		// are not nodes, and a label on them would change what they match.
		if strings.ContainsAny(name, "*&") {
			continue
		}
		absID := prefix + name

		if mk.Primary.Unbox() != nil && strings.HasPrefix(mk.Primary.Unbox().ScalarString(), "D2FIXBLOCK") {
			continue
		}
		v := &mk.Value
		if v.BlockString != nil || isPlaceholder(v) || v.Null != nil || v.Suspension != nil || v.Array != nil || v.Import != nil {
			continue
		}
		if v.Map != nil {
			openMap(v.Map, line)
		}
		// Already labelled by a class or an import: leave the label alone.
		if st.labelled[bp+"::"+absID] {
			if v.Map != nil {
				labelMap(v.Map, st, bp, absID+".")
			}
			continue
		}

		switch {
		case mk.Primary.Unbox() != nil && v.Map != nil:
			// `foo: Foo {shape: circle}` → `foo: {label: Foo; shape: circle}`
			if !hasLabelEntry(v.Map) {
				prim := mk.Primary.Unbox()
				prepend(v.Map, entry(line, labelBox(), d2ast.MakeValueBox(prim)))
				mk.Primary = d2ast.ScalarBox{}
				st.converted++
			}
			openMap(v.Map, line)
			labelMap(v.Map, st, bp, absID+".")

		case v.Map != nil:
			if !hasLabelEntry(v.Map) && !(st.spreadTarget && hasClass(v.Map)) {
				e, err := labelEntry(line, generateLabel(name))
				if err != nil {
					continue
				}
				appendEntry(v.Map, e)
				st.generated++
			}
			openMap(v.Map, line)
			labelMap(v.Map, st, bp, absID+".")

		case v.Unbox() != nil:
			// `foo: Foo` → block with the old value as the label.
			*v = d2ast.ValueBox{Map: blockMap(line, entry(line, labelBox(), *v))}
			st.converted++

		default:
			// bare `foo`
			e, err := labelEntry(line, generateLabel(name))
			if err != nil {
				continue
			}
			*v = d2ast.ValueBox{Map: blockMap(line, e)}
			st.generated++
		}
	}
}

// findUndeclared returns the first object in g (or a board under it) that is
// only referenced by edges in this file, with its absolute id and board path.
func findUndeclared(g *d2graph.Graph, bp []string, skip map[string]bool) (string, []string, bool) {
	for _, o := range g.Objects {
		id := o.AbsID()
		// Dotted ids are declared through their parent; an object with an
		// explicit label is declared somewhere (maybe in an import).
		if strings.HasPrefix(id, "_") || strings.Contains(id, ".") || o.Label.MapKey != nil || (o.Label.Value != "" && o.Label.Value != id) {
			continue
		}
		if skip[strings.Join(bp, "/")+"::"+id] {
			continue
		}
		declared := false
		for _, r := range o.References {
			if r.MapKey == nil || r.MapKey.Edges == nil {
				declared = true
				break
			}
		}
		if !declared && len(o.References) > 0 {
			return id, bp, true
		}
	}
	for _, boards := range [][]*d2graph.Graph{g.Layers, g.Scenarios, g.Steps} {
		for _, b := range boards {
			if id, p, ok := findUndeclared(b, append(append([]string{}, bp...), b.Name), skip); ok {
				return id, p, true
			}
		}
	}
	return "", nil, false
}

func processFile(path string, fix bool) (changed bool, msg string, err error) {
	defer func() {
		if r := recover(); r != nil {
			changed, msg, err = false, "", fmt.Errorf("d2 panicked, skipped: %v", r)
		}
	}()
	src, err := os.ReadFile(path)
	if err != nil {
		return false, "", err
	}
	g, _, err := d2compiler.Compile(path, bytes.NewReader(src), nil)
	if err != nil {
		return false, "", fmt.Errorf("does not compile, skipped: %v", err)
	}

	// Block strings are swapped for placeholders before anything else touches
	// the AST: their byte offsets only match the original source until the
	// first recompile.
	var blocks []string
	protectBlocks(g.AST, src, &blocks)

	st := &stats{created: map[*d2ast.Key]string{}, declaredIDs: map[string]bool{}, labelled: map[string]bool{}, classed: map[string]bool{}, spreadTarget: spreadTargets[filepath.Clean(path)] || spreadImport.Match(src)}
	collectLabelled(g, "", st.labelled)
	collectClassed(g, "", st.classed)
	attempted := map[string]bool{}
	for {
		id, bp, ok := findUndeclared(g, nil, attempted)
		if !ok {
			break
		}
		key := strings.Join(bp, "/") + "::" + id
		attempted[key] = true
		label := labelValue(generateLabel(id))
		var setErr error
		g, setErr = d2oracle.Set(g, bp, id+".label", nil, &label)
		if setErr != nil {
			return false, "", fmt.Errorf("declare %q: %v", id, setErr)
		}
		st.declared++
		st.declaredIDs[id] = true
	}

	labelMap(g.AST, st, "", "")
	classMap(g.AST, st, "", "")
	ensureTextGlob(g.AST)
	bracketClasses(g.AST)

	// Block strings (`foo: |lang ... |`) are kept exactly as written: format
	// with placeholders, then put the original bytes back.
	out := stableFormat(g.AST)
	for i, raw := range blocks {
		out = strings.Replace(out, blockPlaceholder(i), raw, 1)
	}
	ruleChanges := st.declared + st.generated + st.converted + st.dotted
	if out == string(src) {
		return false, "", nil
	}
	if fix {
		if err := os.WriteFile(path, []byte(out), 0o644); err != nil {
			return false, "", err
		}
	}
	msg = fmt.Sprintf("declared %d, labels generated %d, shorthand→block %d, dotted label→block %d", st.declared, st.generated, st.converted, st.dotted)
	if ruleChanges == 0 {
		msg = "format only (d2 fmt)"
	}
	return true, msg, nil
}

func main() {
	fix := flag.Bool("fix", false, "rewrite files instead of only reporting")
	flag.Parse()
	root := "."
	if flag.NArg() > 0 {
		root = flag.Arg(0)
	}

	var paths []string
	err := filepath.WalkDir(root, func(p string, e fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if e.IsDir() {
			if skipDirs[e.Name()] && p != root {
				return filepath.SkipDir
			}
			// Only the repo's own tools/ folder (the d2fix tool); tech/sd-notes/tools
			// holds diagrams.
			if p == filepath.Join(root, "tools") {
				return filepath.SkipDir
			}
			return nil
		}
		// Symlinks (the private tech/cardforge mount) are never rewritten.
		if strings.HasSuffix(p, ".d2") && e.Type().IsRegular() {
			paths = append(paths, p)
		}
		return nil
	})
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(2)
	}

	libs := map[string]bool{}
	for _, p := range paths {
		src, err := os.ReadFile(p)
		if err != nil {
			continue
		}
		for _, m := range libImport.FindAllSubmatch(src, -1) {
			target := filepath.Join(filepath.Dir(p), string(m[1]))
			if filepath.Ext(target) == "" {
				target += ".d2"
			}
			libs[filepath.Clean(target)] = true
		}
		for _, m := range spreadImport.FindAllSubmatch(src, -1) {
			target := filepath.Join(filepath.Dir(p), string(m[1]))
			if filepath.Ext(target) == "" {
				target += ".d2"
			}
			spreadTargets[filepath.Clean(target)] = true
		}
	}

	bad, skipped := 0, 0
	for _, p := range paths {
		if libs[filepath.Clean(p)] {
			skipped++
			continue
		}
		changed, msg, err := processFile(p, *fix)
		if err != nil {
			fmt.Printf("%s: error: %v\n", p, err)
			bad++
			continue
		}
		if changed {
			bad++
			verb := "needs fix"
			if *fix {
				verb = "fixed"
			}
			fmt.Printf("%s: %s (%s)\n", p, verb, msg)
		}
	}
	fmt.Printf("%d files checked (%d class/var libraries skipped), %d %s\n", len(paths)-skipped, skipped, bad, map[bool]string{true: "changed", false: "need changes"}[*fix])
	if !*fix && bad > 0 {
		os.Exit(1)
	}
}
