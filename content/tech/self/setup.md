# setup

[setup.d2](./setup.d2)

Development:

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.1_dev
```

Pages:

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.2_pages
```

Fallbacks:

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.3_fallbacks
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.4_heroku
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./setup.d2".layers.5_proxy_pattern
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
