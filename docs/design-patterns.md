# Design patterns

`content/tech/design-patterns/` holds one file per named pattern: `facade.d2`, `proxy.d2`, `strategy.d2`, and so on. Each pattern has a `.d2`, a `.md`, and a link between them, and each diagram that uses a pattern is linked in both directions.

## The pattern file

- **`1_pattern` board.** The generic, abstract structure, with no names from any particular app. It is `_quality: {class: [styled]}`, and it carries the pair link:

  ```d2
  _markdown: {
    class: [_pair_link]
    label: ./strategy.md
    link: ./strategy.md
  }
  ```

- **`.md` note.** Names the pattern, explains it in a short paragraph, and says how it is used here. Its Related Links lists the diagrams that use it.

The pattern file has no `0_base` board. Its context and links live in the `.md`.

## A diagram that uses a pattern

A diagram that matches a pattern spreads the shared board into its own board, then renames the nodes to its concrete parts:

```d2
layers: {
  2_facade_pattern: {
    ...@"../design-patterns/facade".layers.1_pattern
    _markdown: {
      class: [_pair_link]
      label: ./connector.md
      link: ./connector.md
    }
    facade: {
      label: "FastAPI + endpoint router"
    }
  }
}
```

- **Override `_markdown` after every spread.** The spread brings in the pattern's own pair link, which would point at the pattern's note. Replace it with the diagram's own note, right after the spread line.
- **Rename labels, don't redraw.** The shared board is the single source of truth for the shape.
- **Don't spread what you don't need to.** Spread only the pattern board.

## Matching and not matching

- A diagram that matches no pattern gets no pattern node at all. Don't mark "no pattern" anywhere in the repo.
- Algorithm walkthroughs (`content/tech/hackerrank/`) and d2 syntax demos (`content/tech/examples/`) usually match none.
- Board indices are per file. They only need to avoid collisions within that file.
