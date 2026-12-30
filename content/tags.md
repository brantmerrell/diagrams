# tags

[tags.d2](./tags.d2)

```render d2
vars: @"vars.d2"
vars: {d2-config.dark-theme-id: 200}
...@"./tags.d2"
```

## Quality tags

The quality-tag vocabulary: `compiles` (pending style review), `styled` (pending tech review) and `coherent`. A diagram carries a tag by applying its class, for example `_quality: {class: [compiles]}`. The top-level keys of `tags.d2` are the vocabulary the navigator's tag filter reads, so adding a key adds a filter chip.

## Related Links

- [classes.md](./classes.md)
