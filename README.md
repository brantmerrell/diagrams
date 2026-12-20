# Diagram Viewer

Interactive viewer for D2 architecture diagrams with integrated YAML structure navigation.

## Getting Started

Install d2: [d2lang.com/tour/install/](https://d2lang.com/tour/install/)  

install packages:
```bash
bun install
```

run app
```bash
npm run start  # Runs both backend and frontend (recommended)
```

Using the UX:

* The YAML viewer on the left selects diagrams
* YAML viewer can be toggled out of sight

Editing:

* Changes to .d2 files will be rendered in realtime
* New files must be referenced from the pointers.yaml file

MCP Config for copilot:

~/.copilot/mcp-config.json
```json
    "jbm-architecture": {
      "type": "local",
      "command": "node",
      "args": [
        "/Users/dzt44r/github/jbm/diagrams/mcp-server.js"
      ],
      "tools": [
        "*"
      ],
      "source": "user",
      "sourcePath": "/Users/dzt44r/.copilot/mcp-config.json"
    },
```

MCP Config for Claude Code:

TODO

# TODO:

* We want to limit total lines of .d2 to 10,000 until we've made it higher quality
    * inheritance can help with this
        - we can have `abstract/` folders with shared .d2 logic from which others inherit
        - we can use `steps/` rather than layers in some folders to avoid duplicating logic
        - I'll need to plan this out better before I can provide good AI instructions, but I'm open to ideas until then
    * markdown can help. We want the same 10K limit but it's only at 1K right now.
        - inline comments can be moved to markdown
        - overly verbose markdown notes can be moved to markdown
        - code snippets can be moved to markdown
    * blank lines can be removed
    * we don't want to defy the formatting of our custom linter
        - no moving to more concise form
        - no adjusting the rules of the linter
* tag filters should include an "untagged" filter
