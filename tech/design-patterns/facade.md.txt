# facade

[facade.d2](./facade.d2)

## Facade

Provides a simplified interface to a complex subsystem, hiding its internal structure behind a stable public interface. Used here to keep the LLM/tool internals of the PantryPal agent loop behind a single `invoke` entry point.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
direction: right
...@"./facade.d2".layers.1_pattern
_markdown: null
_quality: null
```

The client only ever talks to the facade's single entry point (`start()`). It never sees `CPU`, `Memory`, or `HardDrive` individually.

## Related Links

- [pantrypal.md](../exercises/pantrypal.md)
- [connector.md](../my-chess/connector.md)
