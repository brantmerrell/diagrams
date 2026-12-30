# asynchronism

[asynchronism.d2](./asynchronism.d2)

## Producer-consumer pattern

This board applies the [producer-consumer](../../design-patterns/producer-consumer.md) pattern to asynchronism:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./asynchronism.d2".layers.1_producer_consumer_pattern
_markdown: null
_quality: null
```

## Unsorted

The parts of asynchronism that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./asynchronism.d2".layers.2_unsorted
_markdown: null
_quality: null
```

## TODO

- `producer`: are publishing events really requests? doesn't request imply that a response is necessary?
- `queue`: are publishing events really requests? doesn't request imply that a response is necessary?

Questions on the back-pressure strategies:

- are these really strategies or are they mechanisms?
- as labelled, a rate limiter, a circuit breaker, a buffer manager, and a load shredder sound like parts of the same goal
- it's possible the designer chooses between them because only one is needed, but it's possible multiple are needed
- unless there's a strategy called the "rate limiter" strategy, the "circuit breaker" strategy, etc
- in which case these objects should have nodes and edges inside of them
- TODO: do these deserve their own layers?

## Related Links

- [producer-consumer.md](../../design-patterns/producer-consumer.md)
