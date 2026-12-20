# connector

[connector.d2](./connector.d2?layer=2_facade_pattern)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./connector.d2".layers.1_sequence
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./connector.d2".layers.2_facade_pattern
```

## Connector
The connector is the one HTTP surface my-chess exposes to other processes. Its job is to hide the python-chess, NetworkX and diagon pieces behind two endpoints (`GET /links`, `PUT /graphdag`), so a caller never needs to know which library does the work.

Its listening port is not fixed. The app reads `PORT` from the environment and hands it to uvicorn; the port handoff is described in [ports.md](../dev/ports.md). The blender renderer finds the connector through that dynamic port, not a hard-coded one.

## TODO

- `app`: {PORT}

## Related Links
- [facade.md](../design-patterns/facade.md)
- [ports.md](../dev/ports.md)
