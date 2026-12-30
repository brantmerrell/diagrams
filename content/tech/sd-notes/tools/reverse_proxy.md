# reverse_proxy

[reverse_proxy.d2](./reverse_proxy.d2)

## Proxy pattern

This board applies the [proxy](../../design-patterns/proxy.md) pattern to a reverse proxy:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./reverse_proxy.d2".layers.1_proxy_pattern
direction: right
_markdown: null
_quality: null
```

## Unsorted

The parts of a reverse proxy that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./reverse_proxy.d2".layers.2_reverse_proxy
direction: right
_markdown: null
_quality: null
```

## TODO

- `ssl_termination`: what is SSL termination?
- `load_balancer`: where is this configured / managed?
- `request_router`: what resource handles this? Does the developer configur it?
- `rate_limiter`: what performs the rate limiting?
- `reverse_proxy.ssl_termination`: what performs the decryption?
- `reverse_proxy.rate_limiter`: what checks the limits?
- `reverse_proxy.cache`: how to prevent false negatives when information is present but outdated?
- `security_features`: what performs these? Does the developer write them? Does the cloud provide them?

- `ssl_termination`: TODO class
- `request_router`: why diamond? Is it a condition?
- `request_router`: TODO class
- `rate_limiter`: TODO class

## Related Links

- [proxy.md](../../design-patterns/proxy.md)
