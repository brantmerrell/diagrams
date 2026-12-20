# basic_usage

[basic_usage.d2](./basic_usage.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./basic_usage.d2"
```

## Notes

[1] **BrowserRouter**

```
/ → Reader
/auth → Auth
* → redirect /
```

[2] **Reader**

```
render SentenceView,
WordGloss, AudioPlayer,
Navigation
```

## Related Links
