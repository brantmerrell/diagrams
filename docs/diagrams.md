# Writing d2 diagrams

## Boards: layers or steps

A d2 file holds one or more boards. The viewer lists them in declaration order, and the first board is the default.

- **`layers:`** — independent views. Layers don't inherit from each other.
- **`steps:`** — a sequence of states. Each step inherits everything from the steps before it, and changes only what differs.

Use steps when each state builds on the one before, as in `content/chess/chess_windmill.d2` or `content/tech/dev/ports.d2` (steps 0–2). Use layers when the views are unrelated.

Steps rules:

- **Removing an edge:** `(a -> b)[0]: null`. The `[0]` is the index of the edge among those with the same endpoints.
- **Removing a node:** `node: null`. Deleting a container removes its children and the edges that touch them.
- **Re-declaring a node:** writing it again in a later step updates it. To change a node's label, write `node: {label: "..."}`.
- **Every step must add something.** A step that only deletes doesn't render.

## Every board starts with a quality tag

`_quality: {class: [compiles]}` goes on each board when it's created. Upgrade it as you review:

- `styled` once the layout reads well
- `coherent` once it accurately represents the concept it's meant to convey

`content/tags.d2` defines the vocabulary, and `content/tech/tags.json` indexes it. See [indexes.md](indexes.md).

## Shared styling

Import the shared libraries with a path relative to the file:

```d2
classes: @"../../classes"
classes: @"../../tags"
```

- `classes.d2` holds the visual classes: `obj_*` and `edge_*`, `_link`, `to_add`, `to_remove`, `unchanged`, `future`, sequence and gate classes, plus `generic_node` and `generic_edge`, which the linter applies by default. `class_legend.d2` shows them all.
- `story_classes.d2` holds classes for the story diagrams.
- `tags.d2` holds the `_quality` vocabulary.

Class **names** are a contract with `src/diagramSemanticThemes.css`. Renaming one silently breaks its light and dark colours.

Never put `direction:` in a classes file. Inside a `classes: @` import it's read as a class named `direction` and does nothing. Set `direction` in the board that needs it.

Write a single class in brackets: `class: [obj_socket]`. The linter enforces this.

## Layout and theme

`content/vars.d2` sets the defaults for every diagram: TALA layout, theme `300` (Terminal) and dark theme `201`. Import it, then override only what differs:

```d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk}
```

Keep the braces. `vars: d2-config.layout-engine: elk` compiles, but d2 ignores it.

In a note's `render d2` block, add `vars: {d2-config.dark-theme-id: 200}` (Dark Mauve). Put that override **after** any `...@` line: an imported board brings its file's config with it, and the later setting wins.

## Links

- A `link:` to another diagram starts with `./` or `../`. Write `link: ./data_model.d2`, never `link: data_model.d2`, or the viewer can't follow it.
- A `.d2` links to other `.d2` files. The one exception is its own markdown pair, described in [markdown.md](markdown.md).

## Debugging write-ups

Follow `content/tech/dev/make.d2`, `zombie-processes.d2` and `docker-recreate-bug.d2`. Use one or two numbered diagnosis boards, then a `fix` board with the `plan` classes. Put the reasoning in `note: {shape: text; label: "..."}` blocks.

## Where a diagram lives

A diagram's URL is its path relative to `content/`. `content/tech/dev/make.d2` is served at `/tech/dev/make.d2`. Root-level files such as `content/class_legend.d2` are served at `/class_legend.d2`.

## Validating

Run `d2 validate <file>` on each `.d2` you change. Then run `bun run lint:d2`. See [linter.md](linter.md).
