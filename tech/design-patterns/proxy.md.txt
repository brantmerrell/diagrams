# proxy

[proxy.d2](./proxy.d2)

## Proxy

A stand-in object that shares the real subject's interface and controls access to it. The client believes it is talking to the real thing; the proxy adds caching, routing, protection, or indirection before delegating.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./proxy.d2".layers.1_pattern
direction: right
_markdown: null
_quality: null
```

The client holds a reference typed as `Subject` and cannot tell the proxy from the real subject. That substitutability is what lets a reverse proxy, a CDN edge, or a dev-server proxy be inserted without changing the caller.

## Related Links

- [reverse_proxy.md](../sd-notes/tools/reverse_proxy.md)
- [cdn.md](../sd-notes/tools/cdn.md)
- [mint.md](../sd-notes/designs/mint.md)
- [setup.md](../app/setup.md)
