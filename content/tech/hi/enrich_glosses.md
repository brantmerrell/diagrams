# enrich_glosses

[enrich_glosses.d2](./enrich_glosses.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./enrich_glosses.d2".layers.1_enrich_glosses
```

## Notes

[1] **enrich_glosses.py: load .env**

* DATABASE_URL
* AZURE_TRANSLATOR_KEY
* AZURE_TRANSLATOR_REGION

[2] **enrich_glosses.py**

split into batches of 100

[3] **enrich_glosses.py**

repeat translate → upsert → commit for each batch

## Related Links
