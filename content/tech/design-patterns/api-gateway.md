# api-gateway

[api-gateway.d2](./api-gateway.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./api-gateway.d2".layers.1_pattern
```

## API Gateway
A single entry point that fronts a set of backend services. It owns cross-cutting concerns — authentication, rate limiting, request routing, response aggregation — so no individual service has to, and so clients need to know only one address.

## related links

- [sd.md](../sd-notes/GeneralMotors/sd.md)
- [mcp.md](../sd-notes/tools/mcp.md)

Unlike a plain Proxy, the gateway fans out to *many* services and may compose their responses. Clients get one address, one auth scheme, and one failure surface.
