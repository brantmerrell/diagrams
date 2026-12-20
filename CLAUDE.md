# diagrams — agent instructions

The project guide lives in `docs/`. Read the file that covers what you're changing before you edit it:

- [docs/overview.md](docs/overview.md) — what the repo holds, commands, layout, deployment, private content
- [docs/indexes.md](docs/indexes.md) — `content/pointers.yaml` (navigator) and `content/tech/tags.json` (quality filter)
- [docs/diagrams.md](docs/diagrams.md) — d2 boards (layers and steps), quality tags, shared classes, links
- [docs/markdown.md](docs/markdown.md) — note and diagram pairs, the Related Links format, link rules
- [docs/design-patterns.md](docs/design-patterns.md) — pattern files, how diagrams consume them
- [docs/d2-mistakes.md](docs/d2-mistakes.md) — common d2 mistakes and how to avoid them
- [docs/linter.md](docs/linter.md) — what `lint:d2` enforces and why
- [docs/bandwidth.md](docs/bandwidth.md) — the 10,000-line budget and what it means

Keep this file short. When a convention changes, update the matching file in `docs/`, not this one.

## Working rules for agents

- After editing a `.d2` file, run `d2 validate <file>` and `bun run lint:d2`.
- After editing diagrams, run `node scripts/build-tags-manifest.mjs`.
- Use the linter as written. Propose rule changes; don't make them.
- Never stage, commit or push without explicit approval.
- Don't start or stop dev servers. Ask the user to run them.
- Never write to, publish or copy `content/tech/cardforge`.
