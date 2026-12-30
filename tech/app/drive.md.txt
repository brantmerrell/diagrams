# drive

[drive.d2](./drive.d2)

## Overview

The private `anonymous_client` diagrams live in a Google Drive folder that's mounted locally. They're symlinked into `tech/`, excluded from git and deployments, and compiled and served by the local viewer:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./drive.d2".layers.0_overview
direction: right
_markdown: null
_quality: null
```

## Sync

A systemd timer runs a sync every 5 minutes: a two-way `rclone bisync` for the `.d2` files and docs, then a one-way pass that bakes the SVGs' theme into plain CSS, renders them to PNG and uploads only the PNGs:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./drive.d2".layers.1_sync
direction: right
_markdown: null
_quality: null
```

**Why not sync the SVGs directly?** The viewer themes raw d2 SVGs in the browser (light/dark toggle plus `diagramSemanticThemes.css`), so the raw files look wrong anywhere else. Drive's previewer also rejects attribute selectors and rasterizes SVGs blurrily. So the theme is flattened into the file and rendered to PNG. All of that happens in `~/.cache`, never in the mount.

