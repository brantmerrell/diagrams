# chain-of-responsibility

[chain-of-responsibility.d2](./chain-of-responsibility.d2)

## Chain of Responsibility

Passes a request along a chain of handlers until one of them handles it, decoupling the sender from which handler acts. Used here to describe a fixed sequence of response-pipeline steps that each act on and pass along the agent's reply.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./chain-of-responsibility.d2".layers.1_pattern
_markdown: null
_quality: null
```

Each handler gets a chance to act on the request/response before passing it to the next link in the chain.

## Related Links

- [pantrypal.md](../exercises/pantrypal.md)
- [dns.md](../sd-notes/tools/dns.md)
