# dns

[dns.d2](./dns.d2)

## Chain of responsibility pattern

This board applies the [chain of responsibility](../../design-patterns/chain-of-responsibility.md) pattern to DNS resolution:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./dns.d2".layers.1_chain_of_responsibility_pattern
direction: right
_markdown: null
_quality: null
```

## Unsorted

The parts of DNS resolution that don't fit the pattern yet:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./dns.d2".layers.2_unsorted
_markdown: null
_quality: null
```

## Related Links

- [chain-of-responsibility.md](../../design-patterns/chain-of-responsibility.md)
