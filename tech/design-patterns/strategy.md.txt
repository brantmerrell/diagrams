# strategy

[strategy.d2](./strategy.d2)

## Strategy

A family of interchangeable algorithms behind one interface. The context holds a reference to the interface and delegates; swapping the concrete strategy changes behaviour without touching the context.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./strategy.d2".layers.1_pattern
_markdown: null
_quality: null
```

The context never branches on which algorithm is in use — the choice is data, not control flow. Adding a fourth strategy means adding a class, not editing the context.

## Related Links

- [load_balancer.md](../sd-notes/tools/load_balancer.md)
- [ascii_chess_ts.md](../my-chess/ascii_chess_ts.md)
- [blender_renderer.md](../my-chess/blender_renderer.md)
