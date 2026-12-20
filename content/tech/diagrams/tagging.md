# tagging

[tagging.d2](./tagging.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./tagging.d2".layers.1_tagging
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./tagging.d2".layers.2_filter
```

## Notes

[1] **scripts/\nbuild-tags-manifest.mjs**

  run by deploy.yml before tech/
  is copied into dist/, or by hand:
  `node scripts/build-tags-manifest.mjs`
| {
  class: [generic_node]

[2] **scripts/lib/tags.mjs**

  matches `class: name` and
  `class: [a; b]` multi-class
| {
  class: [generic_node]

[3] **content/tech/tags.json**

  static stand-in for the API on
  GitHub Pages — useDiagramTags
  falls back to /tech/tags.json
| {
  class: [generic_node]

[4] **Navigator.tsx\ntag select**

  sets ?tag=styled URL param —
  filtered views are shareable
| {
  class: [generic_node]

[5] **Navigator.tsx\ntag select**

  `pruneByTag()` hides untagged branches
| {
  class: [generic_node]

[6] **Navigator.tsx\ntag select**

  search results, j/k/gg/G cycling,
  and COPY all follow the filter
| {
  class: [generic_node]

## Related Links
