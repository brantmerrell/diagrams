# producer-consumer

[producer-consumer.d2](./producer-consumer.d2)

## Producer-Consumer

Producers append work to a bounded queue; consumers drain it at their own rate. The queue decouples the two in time, absorbs bursts, and makes back-pressure explicit.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./producer-consumer.d2".layers.1_pattern
_markdown: null
_quality: null
```

The interesting design work is not the queue — it is what happens when it fills. Blocking, shedding, buffering, and circuit-breaking are the four answers, and picking one is a product decision.

## Related Links

- [asynchronism.md](../sd-notes/tools/asynchronism.md)
