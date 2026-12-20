# frontend

[frontend.d2](./frontend.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./frontend.d2".layers.1_auth
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./frontend.d2".layers.2_load
```

## Notes

[1] **Auth.tsx\n/auth**

  render email form
| {
  class: [generic_node]

[2] **FastAPI**

  sends magic-link email
| {
  class: [generic_node]

[3] **Reader.tsx\n/**

  render:
  * SentenceView
  * WordGloss
  * AudioPlayer
  * Navigation
| {
  class: [generic_node]

## TODO

- `Auth`: TODO: verbs are edges, endpoints are nodes
- `Auth`: TODO: verbs are edges, endpoints are nodes
- `Reader`: TODO: verbs are edges, endpoints are nodes
- `AuthProvider`: TODO: verbs are edges, endpoints are nodes
- `Reader`: TODO: verbs are edges, endpoints are nodes
- `Reader`: TODO: verbs are edges, endpoints are nodes

## Related Links
