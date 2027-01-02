# agent-metrics

[agent-metrics.d2](./agent-metrics.d2)

## Cache hit rate

The hit rate is not a property of the cache. It is a ratio between two kinds of traffic: the repeated prefix (a hit) and the new turn (a miss).

```render d2
...@"./agent-metrics.d2".layers.1_cache
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

`hit rate = hits / (hits + misses)`, measured per request.

The number only moves if the *prefix* stays byte-identical between calls. The prefix is the system prompt and the tool schemas — everything before the conversation history. If any byte of it changes, the cache is void from that point onward, and the miss covers the whole prefix.

This is why a low hit rate usually means "the prefix kept changing", not "the cache is broken".

## Why cache misses look like a bug

```render d2
...@"./agent-metrics.d2".layers.2_cache_breaks
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

The defining property of a cache miss is that **it is silent**. The request succeeds. The answer is correct. It just costs more and takes longer. Nothing in the response says "I recomputed 40k tokens."

So a broken cache presents as *"the agent got expensive this week"* — a cost complaint, not an error. By the time anyone investigates, the usual culprit is one of:

| Change | Why it breaks the cache |
| --- | --- |
| Timestamp at the top of the prompt | A different second means a different prefix |
| Tools reordered between calls | Same tools, different bytes, no match |
| History edited, trimmed, or reformatted | Rewrites an already-cached region |
| Per-request UUID early in the text | Unique per call, so nothing ever matches |
| Switching models mid-session | Each model has its own cache |

The fix is almost always ordering: put stable content first, volatile content last.

## Error rate

Error rate is the metric most often reported as one number and least often useful that way. Three causes need three different responses:

```render d2
...@"./agent-metrics.d2".layers.3_metrics
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

- **Transient** — `429`, `503`, timeouts. Correct response: retry with exponential backoff and jitter.
- **Permanent** — `400`, auth failures, context overflow. Retrying is futile; the request must change.
- **Semantic** — the call succeeded and the answer is wrong. No error code at all; only evals catch it.

Blending these into "2% error rate" hides which one you have. A service at 2% transient errors is healthy. A service at 2% permanent errors is broken, and every retry doubles the spend.

## Parent and child spans

A **parent** span is one user turn. A **child** span is one step inside it: a single model call, or a single tool call.

```render d2
...@"./agent-metrics.d2".layers.4_parent_child
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

Two consequences follow, and they explain most surprising bills:

1. **Child costs add up.** The parent's cost is the sum over every child the loop made — not the price of one model call.
2. **Parent latency is not child latency.** A `p50` of 40 seconds for the parent may be five children at a few seconds each. Tune the children; measure the parent.

The superlinearity is the part that catches people. With a growing history, each tool call re-sends everything before it:

> 5 tool calls, each re-sending 30k tokens of history, is **150k input tokens** for what felt like one question.

An agent loop is therefore *quadratic* in turns, not linear — which is also why the cache hit rate matters so much: at a ~10x discount on cached input, keeping the prefix stable is worth more than most prompt-tuning.

## Rules of thumb

- Cache hit rate measures **prefix stability**. Compare it only against runs of the same agent.
- Split error rate by cause before drawing conclusions. Retrying a permanent error is pure waste.
- Budget per **parent**, tune per **child**.
- If cost rose and latency rose together with no error spike, suspect the cache first.

## Related Links
- [ai-stack.md](./ai-stack.md)
