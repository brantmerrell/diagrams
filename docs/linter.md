# The d2 linter

`tools/d2fix` is a Go program that checks and fixes d2 sources under `content/`. It is the repo's standard for d2 formatting. Its rules are deliberate. Don't change them, and don't rewrite files into a more concise form to get around them. If a rule gets in the way, raise it first.

## Running it

```bash
bun run lint:d2        # report only; exit 1 if any file would change
bun run lint:d2:fix    # rewrite the files
```

Go must be on the `PATH`. If the `go` command isn't found, add the Go install's `bin` directory to `PATH` first.

## What it changes

It only touches nodes and edges, and never the contents of block strings.

1. **Undeclared edge endpoints** are declared with a generated label.
2. **`foo: Foo`** becomes a block with `label: Foo`. Other entries on the same line are kept after the label.
3. **A bare node or a map without a label** gets a label generated from its id. The id is split on `_`, `-` and camelCase, and each word is capitalised. IDs that begin with `_` are left alone.
4. **Edges with no class** get `generic_edge`. **Nodes with no class** get `generic_node`.
5. **Single classes are bracketed:** `class: x` becomes `class: [x]`. Filter keys such as `&class` are left alone, because d2 v0.9 panics on a list there.
6. **Every processed file** gets `**.style.text-transform: none` at its root, so labels show exactly as written.
7. **Block strings** (`|md ... |`, `|yaml ... |`) are copied byte for byte.

Any other difference from `d2 fmt` output is reported as a format change.

## Libraries are skipped

Files imported with `classes:` or `vars:` are libraries, not diagrams, so the linter skips them. The count is printed at the end of each run.

## When a file doesn't compile

The linter reports it as skipped and doesn't touch it. Fix the compile error first.
