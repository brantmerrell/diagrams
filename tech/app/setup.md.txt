# setup

[setup.d2](./setup.d2)

## Development

`bun run start` runs `scripts/dev.sh`, which starts the vite dev server and the express server (`server.js`) on ephemeral ports. Vite proxies `/api` and `/tech/*.svg` to express, and express runs one `d2 --watch` per open diagram:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.1_dev
direction: right
_markdown: null
_quality: null
```

## Pages

On GitHub Pages, GitHub Actions compiles the d2 sources, builds the manifests and runs `vite build`, then publishes the artifacts and the static site:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.2_pages
_markdown: null
_quality: null
```

## Fallbacks

GitHub Pages has no backend, so the browser falls back to prebuilt static files where the dev server would use `/api`:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.3_fallbacks
_markdown: null
_quality: null
```

## Heroku

The same app served from Heroku:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.4_heroku
_markdown: null
_quality: null
```

## Proxy pattern

The dev setup is a [proxy](../design-patterns/proxy.md): the browser talks to vite, which forwards matching requests to express:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.5_proxy_pattern
_markdown: null
_quality: null
```

## Notes

[1] **Sources**

* `tech/**/*.d2`
* `pointers.yaml`

[2] **Env Local: .env.local**

`VITE_BACKEND_PORT=_`

[3] **Actions Steps**

* compile d2 → svg
* build manifests
* vite build

[4] **Artifacts List**

* `tech/*.svg`
* `scenarios.json`
* `tags.json`
* `*.d2.txt` sources

[5] **API: No backend on Github Pages**

* `/api/tech/tags`
* `/api/tech/scenarios`
* `/api/d2/source`

[6] **Artifacts**

* `tech/tags_json`
* `scenarios.json`
* `*d2.txt`

## TODO

- `4_heroku`: spacing to avoid overlap in edge names:

## Related Links

- [proxy.md](../design-patterns/proxy.md)
