# blender_renderer

[blender_renderer.d2](./blender_renderer.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./blender_renderer.d2".layers.1_strategy_pattern
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./blender_renderer.d2".layers.2_renderer
```

## Renderer strategy
The Blender addon does not talk to the connector's internals. It asks a renderer backend to draw a position, and the backend can be swapped (diagon ASCII, SVG, or Blender) without changing the addon. That is the strategy pattern: one interface, several interchangeable implementations.

The addon finds the connector through `CONNECTOR_URL`. That value is assigned at runtime, so it follows the connector's dynamic port; see [ports.md](../dev/ports.md).

## TODO

- TODO: verbs are edges; URI/URL are nodes

## Related Links
- [strategy.md](../design-patterns/strategy.md)
- [ports.md](../dev/ports.md)
