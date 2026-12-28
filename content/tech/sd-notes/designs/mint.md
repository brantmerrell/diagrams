# mint

[mint.d2](./mint.d2)

## Initial

The starting design:

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./mint.d2".layers.1_initial
_markdown: null
_quality: null
```

## Final

The design after the changes:

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./mint.d2".layers.2_final
_markdown: null
_quality: null
```

## 3_proxy_pattern

```yaml
extends:
  - "../../design-patterns/proxy.layers.1_pattern"
nodes:
  "client": {"label": "Browser"}
  "subject": {"label": "public HTTP API"}
  "proxy": {"label": "Web Server"}
  "proxy.request": {"label": "handle request"}
  "proxy.control": {"label": "auth / route"}
  "real": {"label": "Internal services"}
  "real.request": {"label": "handle request"}
  "design_pattern": {"label": "design pattern: proxy", "link": "../../design-patterns/proxy.d2", "class": "_link"}
```

## TODO

- `AccountsAPI`: is this the right edge class?

- TODO: zig-zag

## Related Links
