# mint

[mint.d2](./mint.d2)

## Initial

The starting design:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./mint.d2".layers.1_initial
direction: right
_markdown: null
_quality: null
```

## Final

The design after the changes:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./mint.d2".layers.2_final
direction: right
_markdown: null
_quality: null
```

## 3_proxy_pattern

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./mint.d2".layers.3_proxy_pattern
direction: right
_markdown: null
_quality: null
```

## TODO

- `AccountsAPI`: is this the right edge class?

- TODO: zig-zag

## Related Links
