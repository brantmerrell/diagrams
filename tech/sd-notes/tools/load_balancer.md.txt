# load_balancer

[load_balancer.d2](./load_balancer.d2)

## Strategy pattern

This board applies the [strategy](../../design-patterns/strategy.md) pattern to load balancing:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./load_balancer.d2".layers.1_strategy_pattern
_markdown: null
_quality: null
```

## Unsorted

The parts of load balancing that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./load_balancer.d2".layers.2_unsorted
direction: right
_markdown: null
_quality: null
```

## TODO

- algorithms: simple, capacity-aware, load-aware, session-sticky, retry-if-unhealthy (health-aware?)

## Related Links

- [strategy.md](../../design-patterns/strategy.md)
