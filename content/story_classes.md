# story_classes

[story_classes.d2](./story_classes.d2)

## Story classes

Classes for story diagrams: `_deity`, `_character`, `_character_minor` and `_union`. They set the outline colour and size of each kind of node, and [lineage.md](./stories/mahabharat/lineage.md) imports them alongside the shared classes.

```render d2
vars: @"vars.d2"
vars: {d2-config.dark-theme-id: 200; d2-config.layout-engine: elk; d2-config.theme-id: 200}
...@"./story_classes.d2"
```

## Related Links

- [classes.md](./classes.md)
- [lineage.md](./stories/mahabharat/lineage.md)
