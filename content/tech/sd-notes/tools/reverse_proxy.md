# reverse_proxy

[reverse_proxy.d2](./reverse_proxy.d2)

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./reverse_proxy.d2".layers.1_proxy_pattern
```

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./reverse_proxy.d2".layers.2_reverse_proxy
```

- [proxy.md](../../design-patterns/proxy.md)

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
