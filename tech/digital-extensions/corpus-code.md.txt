# Corpus Code

[corpus-code.d2](./corpus-code.d2)

## Diagrams Integration

What's a coherent way to synergize the diagrams viewer with Corpus Code (CC)?

Diagrams viewer (Dv) is meant to enable diagrams as a way to absorb information gathered by AI, and to provide a coherent plan on which the AI can act.

CC is meant to provide tagging and visuals of these tags for a codebase.

Both apps are still in development, so the integration requires that they both have the freedom to expand their capabilities in an exploratory way.

Dv development is currently trying to narrow down the highly flexible options provided by the d2 language. The `pointers.yaml` file is a developer and AI tool, not a user-friendly navigation system. We're considering adding features like a standardized "upstream" node in each diagram that allows us to visit things the diagram inherits, a "downstream" node that allows links to thinks that inherit from the diagram, etc. The way in which diagrams and markdown files work together. Etc.

## Document

The most immediately appliable business model for diagrams starts as a documentation mechanism allowing a developer to collaborate effectively with AI:

```render d2
...@"corpus-code.d2"
_markdown: null
# ...@"corpus-code.d2".steps.document
vars: {d2-config.dark-theme-id: 200}
```

## Present

As the app matures it can be ready for an interactive audience, still requiring an architect or forward-deployed engineer to drive, but will be able to keep up with the process of planning and brainstorming:

```render d2
...@"corpus-code.d2"
_markdown: null
# ...@"corpus-code.d2".steps.present
vars: {d2-config.dark-theme-id: 200}
```

## Collaborate

The next level of maturity will be capable of collaboration. So it'll have roles-based edit & read access to particular diagrams.

```render d2
...@"corpus-code.d2"
_markdown: null
# ...@"corpus-code.d2".steps.1_forward
vars: {d2-config.dark-theme-id: 200}
```

## Related Links

- [business-model.md](./business-model.md)
