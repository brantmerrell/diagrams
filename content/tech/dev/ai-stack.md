# ai-stack

[ai-stack.d2](./ai-stack.d2)

## The stack

Model, agent, and harness are not rival words for the same thing. They are rungs of one ladder: each level wraps the one below it.

```render d2
...@"./ai-stack.d2".layers.1_stack
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

- **Model** — the weights. It predicts the next token, given a context window. It has no memory between calls, no tools, and no loop. Trained once; the weights are fixed.
- **Harness / runtime** — the software around the model. It assembles the prompt, runs the tool loop, enforces permissions, and tracks budget. The model is stateless; the harness is where state lives.
- **Agent** — what you get when the harness runs a loop toward a goal: observe, decide, act, observe. The *agent* is the loop and its tools, not the model. The model supplies judgment; the harness supplies agency.

## Where the named things sit

```render d2
...@"./ai-stack.d2".layers.2_where
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

| Name | Rung | What it actually is |
| --- | --- | --- |
| GPT, Claude, Llama, Qwen | model | Weights, reached over an API or run locally |
| Ollama, llama.cpp | model runtime | Runs weights on your own hardware |
| OpenClaw, Claude Code, Copilot | harness | An agent runtime, plus channels, skills, or editor tools |
| LangChain, CrewAI, AutoGen | harness | Frameworks for building your own agent loop |
| MCP | protocol | How a harness exposes tools and data to a model |
| Function calling | protocol | The model asking for a tool as structured JSON |
| RAG | pattern | Retrieve once, then answer — no decisions, no loop |
| Workflow engine | pattern | You write the steps; the model fills them in |

## The confusions that cost time

```render d2
...@"./ai-stack.d2".layers.3_confusions
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

- **A model is not an agent.** A model answers once and stops. An agent keeps going until a goal is met. Swapping the model does not create an agent — the loop does.
- **RAG is not an agent.** RAG fetches context once, then answers. An agent decides *what* to fetch and *when to stop*, possibly many times.
- **A workflow is not an agent.** In a workflow, you pick the steps. In an agent, the model picks the steps. Autonomy is the difference, not intelligence.
- **A chatbot is not an assistant.** A chatbot answers a turn. An assistant persists across turns and reaches tools and memory.

The short version: **the model is the brain, the harness is the hands, and the agent is who is driving.** Most "which model should I use" questions are really harness questions — tools, context, and permissions change outcomes far more than a few benchmark points.

## Related Links
- [agent-metrics.md](./agent-metrics.md)
