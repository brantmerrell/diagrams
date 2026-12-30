# cache-aside

[cache-aside.d2](./cache-aside.d2)

## Cache-Aside (Lazy Loading)

The application, not the cache, owns the read path: check the cache, and on a miss read the database and populate the cache before returning. The cache is never in the write path, so it can fail without taking the system down.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./cache-aside.d2".layers.1_pattern
_markdown: null
_quality: null
```

Contrast with read-through, where the cache itself loads from the database. Cache-aside keeps that logic in the application, which means a cold or dead cache degrades latency rather than correctness.

## Related Links

- [application_caching.md](../sd-notes/tools/application_caching.md)
