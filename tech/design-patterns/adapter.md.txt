# adapter

[adapter.d2](./adapter.d2)

## Adapter

Converts the interface of a class into another interface clients expect, letting otherwise-incompatible things work together. Used here to describe a component that normalizes messages between multiple client channels and a single backend request shape.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
direction: right
...@"./adapter.d2".layers.1_pattern
_markdown: null
_quality: null
```

1. **Target**: the client only ever calls the `Target` interface's `request()`.
2. **Adapter** implements that interface and translates the call into `Adaptee`'s incompatible `specificRequest()`.
3. **Adaptee** is the existing class whose interface the client can't use directly.

For example, `channel_adapter` lets `chat_ui` and `voice_ui` talk to `api_chat` without either side knowing about the other's shape.

## Related Links

- [pantrypal.md](../exercises/pantrypal.md)
- [clipboard.md](../dev/clipboard.md)
