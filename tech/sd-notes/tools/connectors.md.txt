# connectors

[connectors.d2](./connectors.d2)

## Mediator pattern

This board applies the [mediator](../../design-patterns/mediator.md) pattern to connectors:

```render d2
direction: right
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./connectors.d2".layers.1_mediator_pattern
_markdown: null
_quality: null
```

## Unsorted

The parts of connectors that don't fit the pattern yet:

```render d2
direction: right
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./connectors.d2".layers.2_unsorted
_markdown: null
_quality: null
```

## TODO

- TODO: links

## Related Links

- [mediator.md](../../design-patterns/mediator.md)
