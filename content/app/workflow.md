# workflow

[workflow.d2](./workflow.d2)

## Superuser workflow

The developer works with an AI agent. The agent queries the task queue, writes the core content and performs the tasks. The developer inspects the content in the viewer and edits it directly, and the viewer renders whatever the content currently says:

```render d2
vars: @"../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../classes"
classes: @"../tags"
...@"./workflow.d2".layers.1_superuser
direction: right
_markdown: null
_quality: null
```

## Related Links

- [business-value.md](./business-value.md)
