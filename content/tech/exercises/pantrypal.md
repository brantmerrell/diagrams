# pantrypal

[pantrypal.d2](./pantrypal.d2)

## Facade pattern

The agent loop is a [facade](../design-patterns/facade.md): `api_chat` (`POST /chat`) calls one `invoke` entry point, and behind it the loop reasons with the LLM provider and calls the search (Tavily) and equipment tools, without the caller seeing any of them:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
classes: {
  chip_pm: {shape: square; width: 30; height: 30; style: {fill: "#4C6EF5"}}
  chip_ceo: {shape: square; width: 30; height: 30; style: {fill: "#F76707"}}
  chip_cx: {shape: square; width: 30; height: 30; style: {fill: "#37B24D"}}
  chip_legal: {shape: square; width: 30; height: 30; style: {fill: "#F03E3E"}}
  chip_baseline: {shape: square; width: 30; height: 30; style: {fill: "#868E96"}}
}
...@"./pantrypal.d2".layers.1_facade_pattern
direction: right
_markdown: null
_quality: null
```

## Adapter pattern

A [channel adapter](../design-patterns/adapter.md) normalizes messages from the chat UI (and a future voice UI) into the backend's request shape, so new channels can plug in without touching the core:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
classes: {
  chip_pm: {shape: square; width: 30; height: 30; style: {fill: "#4C6EF5"}}
  chip_ceo: {shape: square; width: 30; height: 30; style: {fill: "#F76707"}}
  chip_cx: {shape: square; width: 30; height: 30; style: {fill: "#37B24D"}}
  chip_legal: {shape: square; width: 30; height: 30; style: {fill: "#F03E3E"}}
  chip_baseline: {shape: square; width: 30; height: 30; style: {fill: "#868E96"}}
}
...@"./pantrypal.d2".layers.2_adapter_pattern
direction: right
_markdown: null
_quality: null
```

## Architecture

The full PantryPal design. The colour chips mark which stakeholder (Priya, Marcus, Jordan, Diane or the baseline) each component serves:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
classes: {
  chip_pm: {shape: square; width: 30; height: 30; style: {fill: "#4C6EF5"}}
  chip_ceo: {shape: square; width: 30; height: 30; style: {fill: "#F76707"}}
  chip_cx: {shape: square; width: 30; height: 30; style: {fill: "#37B24D"}}
  chip_legal: {shape: square; width: 30; height: 30; style: {fill: "#F03E3E"}}
  chip_baseline: {shape: square; width: 30; height: 30; style: {fill: "#868E96"}}
}
...@"./pantrypal.d2".layers.3_architecture
direction: right
_markdown: null
_quality: null
```

Notes on the components above:

* **Channel adapter**: build now: normalizes input/output so voice can plug in later without touching the core. No voice implementation yet.
* **Allergen disclosure injector**: v1: unconditional visible warning on every recipe/ingredient response — not yet conditional on detected allergens
* **Health-mention disclaimer**: not a route/UI redirect — phrasing the agent includes in its own reply: acknowledge generically, suggest a professional. No toast or UI element needed.
* **Durable user profile**: schema/DB now; stores stated preferences only ("vegetarian" — legal-safe). Health-condition fields stay out until Diane signs off on retention.

## Chain of responsibility

The guardrails are a [chain of responsibility](../design-patterns/chain-of-responsibility.md) over the agent's reply: the allergen disclosure injector adds its warning, then the health-mention handler adds its disclaimer:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
classes: {
  chip_pm: {shape: square; width: 30; height: 30; style: {fill: "#4C6EF5"}}
  chip_ceo: {shape: square; width: 30; height: 30; style: {fill: "#F76707"}}
  chip_cx: {shape: square; width: 30; height: 30; style: {fill: "#37B24D"}}
  chip_legal: {shape: square; width: 30; height: 30; style: {fill: "#F03E3E"}}
  chip_baseline: {shape: square; width: 30; height: 30; style: {fill: "#868E96"}}
}
...@"./pantrypal.d2".layers.4_chain_of_responsibility_pattern
direction: right
_markdown: null
_quality: null
```

## Related Links
- [facade.md](../design-patterns/facade.md)
- [adapter.md](../design-patterns/adapter.md)
- [chain-of-responsibility.md](../design-patterns/chain-of-responsibility.md)
