# api-gateway

[api-gateway.d2](./api-gateway.d2)

## API Gateway

A single entry point that fronts a set of backend services. It owns cross-cutting concerns — authentication, rate limiting, request routing, response aggregation — so no individual service has to, and so clients need to know only one address.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./api-gateway.d2".layers.1_pattern
_markdown: null
_quality: null
```

Unlike a plain Proxy, the gateway fans out to *many* services and may compose their responses. Clients get one address, one auth scheme, and one failure surface.

## Related Links

- [sd.md](../sd-notes/GeneralMotors/sd.md)
- [mcp.md](../sd-notes/tools/mcp.md)
