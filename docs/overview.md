# Overview

A viewer for d2 and mermaid diagrams. A Vite + React frontend reads `content/`, and a `server.js` backend compiles d2 and serves the results. The same content is published to GitHub Pages.

## What the content covers

- this repo itself: `content/app/`
- sibling personal apps: `hi` (`content/tech/hi/`), `my-chess` (`content/tech/my-chess/`)
- local dev environment issues that span apps: `content/tech/dev/`
- interview prep: system design (`content/tech/tools/`), coding (`content/tech/exercises/`)
- design patterns, shared by the diagrams that use them: `content/tech/design-patterns/`

## Commands

| Command | Purpose |
| --- | --- |
| `npm run start` | Runs the backend and frontend together (`scripts/dev.sh`) |
| `bun run lint` | ESLint for the app source |
| `bun run lint:d2` | Checks `content/` against the d2 linter. See [linter.md](linter.md) |
| `bun run lint:d2:fix` | Applies the d2 linter's fixes |
| `bun run report` | Line counts for `.d2` and `.md`. See [bandwidth.md](bandwidth.md) |
| `node scripts/build-tags-manifest.mjs` | Rebuilds `content/tags.json`. See [indexes.md](indexes.md) |
| `bun run review:diagrams` | [Review diagram nodes and edges in Firefox](#reviewing-diagrams) |
| `d2 validate <file>` | Checks one `.d2` file before committing |

## Reviewing diagrams

Start the viewer with `npm run start` in a separate terminal. If Playwright's Firefox isn't installed yet, run `bunx playwright install firefox` once. Then run:

```sh
bun run review:diagrams --node-seconds 2 --edge-seconds 1
```

The command opens Firefox and walks the `.d2` files listed in `content/pointers.yaml` in order. It temporarily adds the `bookmark` class to each node and edge declaration in source order. Both pauses default to 6 seconds; use `bun run review:diagrams --help` to see the options. Private and out-of-tree diagrams are skipped.

Press Ctrl+C to stop. The review restores the original source after each highlight and leaves existing bookmarks alone. Don't edit the diagram being reviewed while the command is running.

## Layout

- `content/` — every diagram and note. Its path is the diagram's URL.
- `content/pointers.yaml` — the navigator tree. See [indexes.md](indexes.md).
- `content/classes.d2`, `content/tags.d2` — shared styling and the quality vocabulary. See [diagrams.md](diagrams.md).
- Common d2 mistakes and their fixes: [d2-mistakes.md](d2-mistakes.md).
- `tools/d2fix/` — the d2 linter, written in Go.
- `scripts/` — build and report scripts. `scripts/lib/tags.mjs` holds the shared file walkers.
- `src/` — the React app. `diagramSemanticThemes.css` keys colours off class names, so class names are a contract.
- `server.js` — the backend. It watches `content/` and streams d2 output to the browser.

## Deployment

`.github/workflows/deploy.yml` compiles every `.d2` to SVG, builds the frontend, and copies `content/` into `dist/` with the same paths, so URLs don't change between local and published builds.

## Private content

`content/tech/cardforge` is a symlink to a private Drive folder. It is gitignored and dockerignored. It must never be published, copied or written to, and it is excluded from the bandwidth count.
