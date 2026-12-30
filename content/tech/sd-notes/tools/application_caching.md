# application_caching

[application_caching.d2](./application_caching.d2)

## Cache-aside pattern

This board applies the [cache-aside](../../design-patterns/cache-aside.md) pattern to application caching:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./application_caching.d2".layers.1_cache_aside_pattern
_markdown: null
_quality: null
```

## Unsorted

The parts of application caching that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./application_caching.d2".layers.2_unsorted
direction: right
_markdown: null
_quality: null
```

## TODO

- `cache_aside_flow`: TODO: zig-zag

## Related Links

- [cache-aside.md](../../design-patterns/cache-aside.md)
