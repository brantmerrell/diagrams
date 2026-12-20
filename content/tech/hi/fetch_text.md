# fetch_text

[fetch_text.d2](./fetch_text.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./fetch_text.d2".layers.1_fetch_text
```

## Notes

[1] **fetch_text.py**

```
slugify(page_title) → ASCII slug
(or codepoint-based slug for pure Devanagari)
```

[2] **fetch_text.py**

```
BeautifulSoup: strip tables, nav, edit links, footnotes
extract `<p>` text → NFC normalize → collapse spaces
```

## Related Links
