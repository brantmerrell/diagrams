# alembic

[alembic.d2](./alembic.d2)

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./alembic.d2".layers.1_migration
```

```render d2
vars: @"../vars/jbm.d2"
classes: @"../../classes"
classes: @"../../tags"
...@"./alembic.d2".layers.2_schema
```

DATABASE_URL overrides sqlalchemy.url (postgres:// → postgresql+asyncpg://)

## Related Links
