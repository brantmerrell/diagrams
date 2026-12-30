# observer

[observer.d2](./observer.d2)

## Observer

A subject keeps a list of dependents and notifies them when its state changes. Observers register and unregister themselves; the subject knows nothing about them beyond the notify interface.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
direction: right
...@"./observer.d2".layers.1_pattern
_markdown: null
_quality: null
```

The subject broadcasts that *something* changed; observers decide what to do about it. That one-way dependency is what lets a file watcher drive an arbitrary number of browser panels it has never heard of.

## Related Links

- [view.md](../app/view.md)
