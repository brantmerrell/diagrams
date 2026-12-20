# generate_audio

[generate_audio.d2](./generate_audio.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./generate_audio.d2".layers.1_sequence
```

## Notes

[1] **generate_audio.py**

```
load .env → DATABASE_URL, GOOGLE_CLOUD_API_KEY
```

[2] **generate_audio.py**

Pass 1: Sentence audio

[3] **generate_audio.py**

repeat per sentence (0.25s delay between requests)

[4] **generate_audio.py**

Pass 2: Word audio

[5] **generate_audio.py**

repeat per unique word form (skip if file already exists)

## TODO

- TODO: verbs are edges; URI/URL is node.

## Related Links
