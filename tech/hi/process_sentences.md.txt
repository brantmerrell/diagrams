# process_sentences

[process_sentences.d2](./process_sentences.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./process_sentences.d2".layers.1_sequence
```

## Notes

[1] **process_sentences.py**

```
segment on ।  ॥  !  ?  .
filter segments < 10 chars
```

[2] **process_sentences.py**

```
parse alignment offsets → word_glosses()
romanize each surface word form
```

[3] **process_sentences.py**

```
repeat translate → romanize → insert for each sentence
audio_path left NULL (filled later by generate_audio.py)
```

## TODO

- TODO: label font is too small

## Related Links
