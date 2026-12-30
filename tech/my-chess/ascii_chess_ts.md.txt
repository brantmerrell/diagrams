# ascii_chess_ts

[ascii_chess_ts.d2](./ascii_chess_ts.d2)

## Strategy pattern

The board's presentation mode is a [strategy](../design-patterns/strategy.md): one `render(fen)` interface with interchangeable renderers for the ASCII board, the link graph and the heatmap:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./ascii_chess_ts.d2".layers.2_strategy_pattern
_markdown: null
_quality: null
```

## Related Links

- [strategy.md](../design-patterns/strategy.md)
