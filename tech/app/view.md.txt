# view

[view.d2](./view.d2)

## Observer pattern

Live reload is an [observer](../design-patterns/observer.md): `server.js` watches `tech/` and broadcasts over SSE, and `D2Panel.tsx` and `Navigator.tsx` each re-fetch when notified:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./view.d2".layers.2_observer_pattern
direction: right
_markdown: null
_quality: null
```

## Related Links

- [observer.md](../design-patterns/observer.md)
