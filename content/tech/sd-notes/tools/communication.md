# communication

[communication.d2](./communication.d2)

## HTTP

A plain HTTP request, step by step:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./communication.d2".layers.1_http
direction: right
_markdown: null
_quality: null
```

* DNS Lookup
* TCP Handshake
* HTTP Request
* Server Processing
* HTTP Response
* TCP Close

## WebSocket

WebSocket communication:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./communication.d2".layers.2_websocket
direction: right
_markdown: null
_quality: null
```

## 3_grpc

```yaml
nodes:
  "client_service": {"label": "Client Service"}
  "server_service": {"label": "Server Service"}
  "protobuf_layer": {"label": "Protocol Buffers", "shape": "hexagon"}
  "http2_layer": {"label": "HTTP/2 + TLS", "shape": "hexagon"}
edges:
  - {"from": "client_service", "to": "protobuf_layer", "label": "serialize"}
  - {"from": "protobuf_layer", "to": "http2_layer", "label": "transport"}
  - {"from": "http2_layer", "to": "server_service"}
  - {"from": "server_service", "to": "http2_layer"}
  - {"from": "http2_layer", "to": "protobuf_layer", "label": "transport"}
  - {"from": "protobuf_layer", "to": "client_service", "label": "deserialize"}
```
<!-- what is with the combination of YAML and d2? Should be one or the other -->

## TODO

- `1_http`: TODO: zig-zag

## Related Links
