# observer

[observer.d2](./observer.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./observer.d2".layers.1_pattern
```

## Observer
A subject keeps a list of dependents and notifies them when its state changes. Observers register and unregister themselves; the subject knows nothing about them beyond the notify interface.

The subject broadcasts that *something* changed; observers decide what to do about it. That one-way dependency is what lets a file watcher drive an arbitrary number of browser panels it has never heard of.

## Related Links
- [view.md](../self/view.md)
