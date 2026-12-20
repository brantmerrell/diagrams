# Bandwidth: surplus and deficit

The 10,000-line limit on `.d2` source is a **mode switch**, not a size target. Its purpose is to say which kind of work the repo needs right now.

- **Deficit** (over 10,000 lines): focus on refining the information already here. Compress the code, and simplify the rendered output, without losing information.
- **Surplus** (under 10,000 lines): room to widen the scope and deepen the content.

The count covers the `.d2` files under `content/`, excluding `content/tech/cardforge`, which is private. Markdown is tracked alongside it but doesn't count toward the limit.

`bun run report` prints the current counts. Measure before you change anything.

Don't treat cutting lines as the goal in itself. Changes that keep the information and make the code or the visuals simpler are the ones that create surplus. Moving content that has already moved, such as `0_base` notes, doesn't.
