# Markdown notes and their diagrams

A note is a `.md` file. When it sits next to a `.d2` with the same name, the two are a **pair**: the note explains the diagram, and the diagram links back to the note.

## Layout of a note

```markdown
# title

[name.d2](./name.d2)

Prose sections, each with a `##` heading.

```render d2
...@"./name.d2".steps.0_first
```

## Related Links
- [other.md](../path/other.md)
```

- **Title first.** The first line is `# title`.
- **Pair link under the title.** `[name.d2](./name.d2)` on its own line, with blank lines around it. It keeps a `?layer=` only when the board it names isn't the first one.
- **Related Links at the bottom.** One `## Related Links` section, last in the file. Each entry is `- [file.md](relative/path/file.md)`. The label is the file name only, with no directory.

## Link rules

- **Notes link to notes.** A link to another diagram goes to that diagram's `.md`, not its `.d2`. The one exception is the pair link.
- **No self-links.** A note doesn't link to its own `.md`.
- **Each entry once.** Don't list the same note twice in a section.
- **Drop the layer when it's the default.** The viewer shows the first board when no layer is given, so `?layer=` is only needed for other boards.
- **External links** keep their own labels. Wiki pages use `### Links` sections for Wikipedia references.

## Embedding diagrams

A note shows its diagram with a `render d2` fence:

````markdown
```render d2
...@"./name.d2".layers.2_view
```
````

Use `.steps.<name>` for steps. The spread pulls in one board, which is how `content/tech/dev/ports.md` shows each of its steps in order.

## The diagram's side of the pair

A `.d2` that has a sibling note carries a `_markdown` node on its first board:

```d2
_markdown: {
  class: [_pair_link]
  label: ./name.md
  link: ./name.md
}
```

It sits next to `_quality` and links back to the note. A `.d2` never links to another diagram's note.

When a diagram spreads a design pattern, the pattern's `_markdown` node comes with it. The consumer overrides it with its own note. See [design-patterns.md](design-patterns.md).

## Notes without a diagram

A note with no sibling `.d2` (such as `content/wiki/wiki.md`) has no pair link. It still follows the title, Related Links and link rules.
