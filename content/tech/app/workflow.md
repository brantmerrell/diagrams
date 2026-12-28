# workflow

[workflow.d2](./workflow.d2)

## Superuser workflow

The developer works with an AI agent. The agent queries the task queue, writes the core content and performs the tasks. The developer inspects the content in the viewer and edits it directly, and the viewer renders whatever the content currently says:

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./workflow.d2".layers.1_superuser
_markdown: null
_quality: null
```

## Related Links

- [business-model.md](./business-model.md)
