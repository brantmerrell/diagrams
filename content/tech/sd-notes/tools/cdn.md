# cdn

[cdn.d2](./cdn.d2)

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./cdn.d2".layers.1_proxy_pattern
```

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./cdn.d2".layers.2_unsorted
```

## Notes

[1] **User (US): cache headers**

* **Cache-Control**: max-age, no-cache, no-store
* **ETag**: Version-based validation
* **Last-Modified**: Time-based validation
## Cache Invalidation
* **Purge**: Remove specific content
* **Ban**: Remove by pattern/tag
* **TTL Expiration**: Automatic cleanup
## Cache Levels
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
