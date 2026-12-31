# classes

[classes.d2](./classes.d2)

## Shared classes

The shared d2 classes: node, edge and object styles (`generic_node`, `generic_edge`, the `obj_*` shapes, the logic gates, and others) that diagrams pull in with `classes: @"../../classes"`. [class_legend.md](./class_legend.md) shows every class rendered.

## Story classes

Classes for story diagrams: `_deity`, `_character`, `_character_minor` and `_union`. They set the outline colour and size of each kind of node, and [lineage.md](./stories/mahabharat/lineage.md) imports them alongside the shared classes.

```render d2
vars: @"vars.d2"
vars: {d2-config.dark-theme-id: 200; d2-config.layout-engine: elk; d2-config.theme-id: 200}
...@"./class_legend.d2".layers.7_stories
```

## Related Links

- [classes.md](./classes.md)
- [lineage.md](./stories/mahabharat/lineage.md)

## Related Links

- [class_legend.md](./class_legend.md)
- [tags.md](./tags.md)
