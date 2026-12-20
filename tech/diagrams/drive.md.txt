# drive

[drive.d2](./drive.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./drive.d2".layers.0_overview
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./drive.d2".layers.1_sync
```

**Why not sync the SVGs directly?** The viewer themes raw d2 SVGs in the browser (light/dark toggle plus `diagramSemanticThemes.css`), so the raw files look wrong anywhere else. Drive's previewer also rejects attribute selectors and rasterizes SVGs blurrily. So the theme is flattened into the file and rendered to PNG. All of that happens in `~/.cache`, never in the mount.

## Related Links
