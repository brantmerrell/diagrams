# cdn

[cdn.d2](./cdn.d2)

## Proxy pattern

This board applies the [proxy](../../design-patterns/proxy.md) pattern to a CDN:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./cdn.d2".layers.1_proxy_pattern
direction: right
_markdown: null
_quality: null
```

## Unsorted

The parts of a CDN that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./cdn.d2".layers.2_unsorted
_markdown: null
_quality: null
```

These are disconnected from each other and this is a call for restructuring.

## Notes

[1] **User (US): cache headers**

* **Cache-Control**: max-age, no-cache, no-store
* **ETag**: Version-based validation
* **Last-Modified**: Time-based validation

**Cache Invalidation**

* **Purge**: Remove specific content
* **Ban**: Remove by pattern/tag
* **TTL Expiration**: Automatic cleanup

**Cache Levels**

* **Browser Cache**: Client-side caching
* **Edge Cache**: CDN point-of-presence
* **Origin Shield**: Additional caching layer

[2] **User (US): tradeoffs**

* minimizes distance to users
* can be costly for high bandwidth
* content could be stale (TTL issues)
* **Push CDN**: origin pushes content proactively
* **Pull CDN**: CDN pulls on cache miss
* URL changes optional (DNS/proxy methods available)

## TODO

TODO:

- wiki links
- layers

## Related Links

- [proxy.md](../../design-patterns/proxy.md)
