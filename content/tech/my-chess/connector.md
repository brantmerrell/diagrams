# connector

[connector.d2](./connector.d2)

## Facade pattern

The connector is the one HTTP surface my-chess exposes to other processes. Its job is to hide the python-chess, NetworkX and diagon pieces behind two endpoints (`GET /links`, `PUT /graphdag`), so a caller never needs to know which library does the work. That is the [facade](../design-patterns/facade.md) pattern. Its listening port is not fixed: the app reads `PORT` from the environment and hands it to uvicorn, so the blender renderer finds the connector through that dynamic port (see [ports.md](../dev/ports.md)):

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./connector.d2".layers.2_facade_pattern
_markdown: null
_quality: null
```

## Related Links
- [facade.md](../design-patterns/facade.md)
- [ports.md](../dev/ports.md)
