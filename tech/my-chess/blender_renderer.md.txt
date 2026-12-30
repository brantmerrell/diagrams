# blender_renderer

[blender_renderer.d2](./blender_renderer.d2)

## Renderer strategy

The Blender addon does not talk to the connector's internals. It asks a renderer backend to draw a position, and the backend can be swapped (diagon ASCII, SVG, or Blender) without changing the addon. That is the strategy pattern: one interface, several interchangeable implementations.

The addon finds the connector through `CONNECTOR_URL`. That value is assigned at runtime, so it follows the connector's dynamic port; see [ports.md](../dev/ports.md).

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./blender_renderer.d2".layers.1_strategy_pattern
_markdown: null
_quality: null
```

## Related Links
- [strategy.md](../design-patterns/strategy.md)
- [ports.md](../dev/ports.md)
