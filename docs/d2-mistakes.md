# Common d2 mistakes

Things that have gone wrong in this repo and the fix for each. Read this before writing a new diagram. For the conventions behind these rules, see [diagrams.md](diagrams.md). For the linter, see [linter.md](linter.md).


### Layers

D2 `layers: {}` and `steps: {}` keep multiple diagram views in one file without them colliding on the canvas. Each named board is one view, and the first board is what loads by default. Keep the top level for imports and shared settings only (`vars`, `classes`, `**.style`). See [diagrams.md](diagrams.md) for how boards are chosen.

- *Name boards by content type.* Use descriptive names with an optional number prefix (`1_sequence`, `2_facade_pattern`, `3_architecture`) so the board switcher is self-documenting.

- *`shape: sequence_diagram` belongs on the layer container, not at top level.* When a layer contains a sequence diagram, put `shape: sequence_diagram` as the first property of the layer block. Actors and messages are children of that same block:
  ```d2
  layers: {
    sequence: {
      shape: sequence_diagram
      actor_a: { class: [obj_client] }
      actor_b: { class: [obj_socket] }
      actor_a -> actor_b: "request"
    }
  }
  ```

- *`direction:` and other layout properties also belong inside the board.* A top-level `direction: right` sits outside every board, so it has no effect on what's drawn. Move it inside the board that needs it.

- *Use alternating arrow direction to zig-zag a long linear flow.* When a straight `A → B → C → D → E` chain is too wide for comfortable reading, reversing alternate edges (`A → B`, `C ← B`, `C → D`, `E ← D`) causes ELK to fold the chain into rows, trading horizontal spread for vertical balance. Use this selectively — only when a flow is genuinely too linear to read at normal zoom. Don't apply it to short chains or to flows where the left-to-right reading order carries meaning.

  **To decide if zig-zag is needed**: render the diagram to SVG and inspect it. If nodes are strung out horizontally across more than ~2/3 of the viewport at a comfortable zoom level, zig-zag will help. 

  When applying zig-zag to a diagram that uses a top-level `direction: right`:
  1. Remove `direction: right` from the top level (it prevents ELK from folding)
  2. Add `direction: right` *inside* each container node that needs a left-to-right internal layout
  3. Alternate the cross-container arrows

  ```d2
  # Too wide — five nodes in a single horizontal band
  User -> Page: { class: [unchanged] }
  Page -> Tab: { class: [unchanged] }
  Tab -> Card: { class: [unchanged] }
  Card -> Button: { class: [unchanged] }
  Button -> Result: { class: [to_add] }

  # Zig-zag — same nodes, alternating arrows, ELK folds into two rows
  User -> Page: { class: [unchanged] }
  Tab <- Page: { class: [unchanged] }
  Tab -> Card: { class: [unchanged] }
  Button <- Card: { class: [unchanged] }
  Button -> Result: { class: [to_add] }
  ```

### Node and style syntax

- *In sequence diagrams, use `.note` child nodes instead of self-referencing arrows.* A `node -> node` arrow in a sequence diagram creates a loopback arc that looks like a round-trip call. For middleware guards, loop annotations, and other side-effects that aren't actual messages between actors, use a `.note` child node instead:
  ```d2
  # Wrong — renders as a loopback arc suggesting a self-call
  platform_api -> platform_api: "beforeHandle: experienceUserRoleValidation\n[PROJECT_CREATE, ADMIN]" {class: [obj_proc]}

  # Correct — renders as an annotation attached to the actor
  platform_api.note1: |md
    * beforeHandle: `experienceUserRoleValidation` [PROJECT_CREATE, ADMIN]
  |
  ```
  Multiple notes on the same actor are numbered: `.note1`, `.note2`, etc.

- *Content that implies real nodes must be drawn as nodes and edges — not dumped into a markdown block.* This is the most common failure mode of notes. Before writing any `|md` block, ask: does this text describe services, files, endpoints, rules, states, or relationships that already exist somewhere? If so, they are real things and belong in the diagram as nodes with edges — the whole point of a diagram. A markdown block is only for genuine annotation (a caveat, a "you are here" reminder, a reviewer aside) that has no structure of its own. Prose that narrates a relationship is a smell:
  ```d2
  # Wrong — the note narrates real nodes and an edge as text
  rule11: {
    label: "qa-tests.mdc RULE 11"
    note: |md
      * The plan lists **4** under *destructive — OUT OF SCOPE*.
      * It wires `guard -> pipeline.p1: STOP destructive cases`.
      * This PR implements the clone flow the plan forbids.
    |
  }

  # Correct — the guard, the out-of-scope bucket, and the STOP edge are real nodes/edges
  plan: {
    guard: "qa-tests.mdc RULE 11" {class: [to_remove]}
    destructive: "Create / Delete / Clone (incl. 4) — OUT OF SCOPE" {class: [to_remove]}
    p1: "qa-tests pipeline · p1" {class: [unchanged]}
    guard -> p1: "STOP destructive cases" {class: [to_remove]}
    guard -> destructive: "excluded by rule 11" {class: [to_remove]}
  }
  this_pr.clone_flow -> plan.destructive: "4 is here — automation forbidden" {class: [to_remove]}
  ```

- *`label:` does not render markdown — use a named child node instead.* Assigning an `|md ...|` block to the `label` property strips all formatting and collapses everything to a single unstyled line. To get rendered markdown inside a container node, give it a named child (e.g. `note`) and assign the `|md` block there:
  ```d2
  # Wrong — label strips markdown; renders as one collapsed line
  my_container: "Required env (CGI-specific)" {
    label: |md
      ```text
      CONNECTOR=https://...
      ```
    |
  }

  # Correct — child node carries the markdown block
  my_container: "Required env (CGI-specific)" {
    note: |md
      ```text
      CONNECTOR=https://...
      ```
    |
  }
  ```


- *Every source line inside a `|md` block renders as its own hard line break — end a line with `\` to keep it flowing as one wrapped paragraph.* D2's markdown renderer doesn't collapse a bare newline into a soft wrap the way prose markdown normally does; each line in the source becomes its own row, regardless of container width. Trailing `\` joins it with the next line before rendering, so long paragraphs wrap naturally instead of breaking wherever the source happened to be edited:
  ```d2
  # Wrong — renders as five short, ragged lines matching the source wrapping
  note: |md
    Not currently wired into this scaffold — `app/agent.py` uses
    `langchain_tavily.TavilySearch` directly with an API key, no CLI
    or Agent Skills involved.
  |

  # Correct — renders as one flowing paragraph that wraps to the container
  note: |md
    Not currently wired into this scaffold — `app/agent.py` uses\
    `langchain_tavily.TavilySearch` directly with an API key, no CLI\
    or Agent Skills involved.
  |
  ```
  List items and other lines meant to stay on their own row (headings, a deliberate short second line) should NOT get a trailing `\`.

- *Unless otherwise specified, nodes must correspond to real things in the codebase or infrastructure — not abstract concepts or evaluation categories.* A node represents a file, service, function, class, API endpoint, database, queue, or other concrete entity. Abstract concepts like "Boundary Respect", "Resilience Improvements", or "Test Quality" are not real things and should not be nodes. 
  ```d2
  # Wrong — fake nodes for abstract concepts
  analysis: {
    boundary_respect: {
      label: "✅ Boundary Respect"
      note: |md
        - Changes within asset-processor/utils
        - No cross-service dependencies
      |
    }
    resilience: {
      label: "✅ Resilience"
      note: |md
        - Handles transient failures
      |
    }
    asset_processor -> boundary_respect: "impact"
  }

  # Correct — show real components and their relationships
  implementation: {
    asset_processor: {
      label: "asset-processor/\nsrc/utils/"
      class: [to_add]
    }
    platform_api: {
      label: "platform-api\ngetSasTokenGeneric()"
      class: [unchanged]
    }
    azure_storage: {
      label: "Azure Storage"
      class: [unchanged]
    }
    asset_processor -> platform_api: "calls (with retry)" {class: [to_add]}
    platform_api -> azure_storage: "fetches SAS token" {class: [unchanged]}
  }
  ```
  Diagrams show *what exists and how it connects*. Analysis, evaluation, and recommendations belong in text (PR comments, design docs, or the commit message) — not as diagram nodes.

- *Classes belong on nodes (and edges), not on labels.* A `label` is a string property — it cannot have a `class` attached to it. Put the `class` on the node itself:
  ```d2
  # Wrong
  my_node: {
    label: "My Label" {
      class: [debug]
    }
  }

  # Correct
  my_node: {
    class: [debug]
    label: "My Label"
  }
  ```

- *Text goes in nodes; edge labels should be minimal or omitted.* When two edge labels sit on adjacent parallel arrows they overlap and become unreadable. Move context into the source or destination node label, and let the edge's `class` convey the relationship type (`unchanged`, `to_add`, `to_remove`). Reserve edge labels only for information that cannot live on either endpoint — such as a cardinality annotation or a short verb that disambiguates multiple edges between the same pair of nodes:
  ```d2
  # Overlapping — two parallel edges with long labels
  udm_attributes -> current_opaque_set: "today: 3 channels used\n(color, roughness, metallic)"
  udm_attributes -> material_conversion_map: "R&D: map additional\nUDM attributes" {class: [to_add]}

  # Correct — context folded into node labels; edges carry only class
  udm_attributes: {
    label: "UDM material attributes\nR&D: map additional attributes"
    class: [unchanged]
  }
  current_opaque_set: {
    label: "current opaque output\ntoday: 3 channels used\n(color + roughness + metallic)"
    class: [unchanged]
  }
  udm_attributes -> current_opaque_set {class: [unchanged]}
  udm_attributes -> material_conversion_map {class: [to_add]}
  ```

- *Avoid `style.fill` on nodes and containers.* Hard-coded fill colors override D2 themes, making diagrams look inconsistent when the theme changes. Rely on `class` definitions and the theme's palette instead. Use `style.stroke` (via classes) to distinguish elements — the theme will handle background colors.

- *Don't repeat style properties inline when a class already covers them.* If a class file defines the color and stroke, applying those same values inline is redundant and creates two sources of truth.
  ```d2
  # Wrong — inline style duplicates what `to_add` already provides
  foo -> bar: "added call" {
    style.stroke: LimeGreen
    style.font-color: LimeGreen
  }

  # Correct — class handles the styling
  foo -> bar: "added call" {class: [to_add]}
  ```
  If a node needs styling from two classes at once (e.g. shape from one, color from another), use the multi-class syntax: `class: [op; to_add]`.

- *`debug` is for debugging concerns, not error paths.* The `debug` class (larger text and a heavier stroke) signals something that needs developer attention — a bug, an unresolved issue, an orphaned class. Don't use it just because a node represents an exception or failure state; those are expected behavior and should use `to_add` or `unchanged` depending on whether the PR introduced them:
  ```d2
  # Wrong — AssertionError is expected behavior, not a debug concern
  assert_fail: {
    label: "AssertionError (linked mesh)"
    class: [op; debug]
  }

  # Correct — it's new behavior introduced by this PR
  assert_fail: {
    label: "AssertionError (linked mesh)"
    class: [op; to_add]
  }
  ```

- *`debug` is a temporary locator aid, not a permanent diagram element.* `debug` exists to help a developer *find* a specific node while working — a "you are here" marker you add, act on, and then remove. It should not be baked into a committed diagram as a way to say "this node is important" or "this is the concerning part." Convey permanent meaning with the semantic classes instead (`to_add`, `to_remove`, `unchanged`), and let edges/notes carry the reasoning. If you catch yourself leaving `debug` on nodes in a finished diagram, replace it:
  ```d2
  # Wrong — debug left on nodes to mark them as "the important ones"
  clone_dialog: "Clone Project dialog" { class: [debug] }
  mutation:     "Backend clone mutation" { class: [debug] }

  # Correct — use semantic classes; a `to_remove` node + a note explains the concern
  clone_dialog: "Clone Project dialog" { class: [unchanged] }
  mutation:     "Backend clone mutation" { class: [to_remove] }
  ```

- *Dollar signs in labels must be escaped as `\$`.* D2 treats `$` as the start of a substitution expression — any `$` not followed by `{` causes a compile error: `substitutions must begin on {`. Escape every literal `$` in node labels and edge labels with a backslash:
  ```d2
  # Wrong — D2 tries to parse $EnvVars as a substitution and fails
  my_node: "propagate value into $EnvVars array" {class: [to_add]}

  # Correct — backslash escapes the dollar sign
  my_node: "propagate value into \$EnvVars array" {class: [to_add]}
  ```
  This most commonly surfaces with PowerShell variable names (`$EnvVars`, `$Env:PATH`), shell variable references, and TypeScript template literal descriptions copied from code.

- *Dots in identifiers must be escaped.* D2 uses `.` as a path separator, so any literal dots in node/method names (e.g. `...` for variadic args, or `e.g.` in labels) must be escaped as `\.`:
  ```d2
  # Wrong — D2 interprets the dots as a nested path
  MyClass: {
    shape: class
    -__process(...)
  }

  # Correct — escape the dots
  MyClass: {
    shape: class
    -__process(\.\.\.)
  }
  ```

- *Use underscore prefixes for node IDs.* D2 reserves words like `label`, `shape`, `style`, `class`, `near`, and `direction` as property keys — using them bare as node IDs causes silent misbehaviour. Prefixing with `_` sidesteps the reserved-word problem entirely. As a byproduct, it also makes broken path references visible in rendered diagrams:
  ```d2
  # Convention: underscore prefix for all node IDs
  _foo: {
    label: Foo
  }

  _bar: Bar

  # Wrong path - shows "_foo" in diagram (underscore visible = bug indicator)
  _bar -> _wrong._path._to._foo

  # Correct path - shows "Foo" label (no underscore = working reference)
  _bar -> _right._path._to._foo
  ```
  This convention helps debugging because if you see an underscore-prefixed ID in the rendered diagram, it indicates an incorrect path reference. Correct paths resolve to the node's label.

- *`|md` blocks need explicit line breaks, or every wrapped line gets forced to full container width.* D2's markdown renderer treats a paragraph as one long unbroken line unless each source line ends with a trailing backslash (`\`) — without it, the rendered text stretches edge-to-edge inside its container regardless of how the source is wrapped at 80 columns. Add `\` at the end of every line within a paragraph (but not the last line of that paragraph) to force real line breaks and get compact, readable text blocks:
  ```d2
  # Wrong — renders as one extremely wide line, ignoring source wrapping
  context: |md
    Provides a simplified interface to a complex subsystem, hiding its
    internal structure behind a stable public interface.
  |

  # Correct — trailing backslash forces a real line break at each line
  context: |md
    Provides a simplified interface to a complex subsystem, hiding its\
    internal structure behind a stable public interface.
  |
  ```
  This applies to any `|md` block — `context:`, node `note:` fields, etc. Blank lines between paragraphs (e.g. before a new heading or list) don't need a trailing `\`.
