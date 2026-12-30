# service-discovery

[service-discovery.d2](./service-discovery.d2)

## Service Discovery

Instances register their actual address with a registry on start and deregister on stop. Clients resolve a logical name through the registry instead of hard-coding a host and port.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./service-discovery.d2".layers.1_pattern
direction: right
_markdown: null
_quality: null
```

Hard-coded ports are a registry with one entry, no health check, and no way to deregister — which is why they collide the moment a second copy of the app starts.

## Related Links

- [ports.md](../dev/ports.md)
