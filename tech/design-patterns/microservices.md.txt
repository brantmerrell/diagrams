# microservices

[microservices.d2](./microservices.d2)

## Microservices

One deployable per bounded context, each owning its own datastore. Services communicate over the network rather than in-process, and are released independently.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
direction: right
...@"./microservices.d2".layers.1_pattern
_markdown: null
_quality: null
```

The defining constraint is the private datastore, not the process count. Services that share one database are a distributed monolith — they gain the network's failure modes without gaining independent deployability.

## Related Links

- [application_layer.md](../sd-notes/tools/application_layer.md)
