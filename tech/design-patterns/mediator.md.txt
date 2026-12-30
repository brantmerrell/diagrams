# mediator

[mediator.d2](./mediator.d2)

## Mediator

Colleagues that would otherwise form an N×N mesh all talk to one mediator instead. The mediator owns the interaction rules, so each colleague only needs to know the mediator.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./mediator.d2".layers.1_pattern
_markdown: null
_quality: null
```

Without the mediator these three colleagues need six directed edges and mutual knowledge of each other. With it, each knows exactly one collaborator and the coupling collapses from N² to N.

## Related Links

- [connectors.md](../sd-notes/tools/connectors.md)
