# Indexes

There are two indexes. They do different jobs and are maintained differently. Don't confuse them.

## `content/pointers.yaml` — the navigator tree

Hand-maintained. It maps real source files, in this repo and in sibling repos such as `../hi` and `../my-chess`, to the `.d2` and `.md` files that describe them. `usePointersYaml.ts` fetches it from `/pointers.yaml` every 2 seconds, and it drives the navigator.

- **A new diagram is invisible until it's listed here.** Creating the file is not enough.
- A diagram tied to one source file goes under that file's path. The nesting doesn't have to match the diagram's path under `content/`.
- A pair of `.d2` and `.md` files are listed together, one after the other.
- A diagram about a change that spans several files or repos can be listed under each place it touches.
- `spotlight:` is a manually curated top-level bucket. It has no special code and no fixed meaning. Rename or restructure it when it stops fitting.

## `content/tech/tags.json` — the quality filter

Generated, not hand-edited, and gitignored. It is rebuilt at deploy time.

Run `node scripts/build-tags-manifest.mjs` after adding or editing diagrams. The script scans every `.d2` file for `_quality: {class: compiles|styled|coherent}` and rewrites this file. Root-level `.d2` files are indexed too, except `tags.d2`, which defines the vocabulary rather than applying it.

The tags drive a multi-select chip bar under the navigator search box. Selection is OR and is stored in the comma-separated `tag` URL parameter. A final hollow-dot `untagged` chip selects diagrams carrying no quality tag; it is the absence of a tag, not a vocabulary entry, and it ORs with the others (`tag=styled,untagged`). Each diagram entry also shows a coloured dot.

Showing a diagram in the tag filter and showing it in the navigator are separate steps.
