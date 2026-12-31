# clipboard

[clipboard.d2](./clipboard.d2)

## Content

How a yank in Vim reaches the system clipboard on Wayland: the keystrokes write Vim's registers, a `TextYankPost` autocmd pipes the yank to `wl-copy`, and the text lands in the Wayland CLIPBOARD or PRIMARY selection, ready to paste with `ctrl+shift+v`, `ctrl+v` or middle-click:

```render d2
direction: right
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./clipboard.d2".layers.1_content
_markdown: null
_quality: null
```

## Adapter pattern

The autocmd is an [adapter](../design-patterns/adapter.md): Vim only knows its registers, the OS only knows `wl-copy` or `xclip`, and the adapter translates between them:

```render d2
direction: right
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./clipboard.d2".layers.2_adapter_pattern
_markdown: null
_quality: null
```

## Related Links

- [adapter.md](../design-patterns/adapter.md)
