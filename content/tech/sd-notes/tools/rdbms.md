# rdbms

[rdbms.d2](./rdbms.d2)

## RDBMS

The parts of a relational database system:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./rdbms.d2".layers.1_rdbms
_markdown: null
_quality: null
```

## Scaling

How a relational database scales as load grows:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./rdbms.d2".layers.2_scaling
_markdown: null
_quality: null
```

## Notes

[1] **Schema Optimization**

**Data Types**
* **Char vs varchar**: Fixed vs Variable length
* **Int vs decimal**: Performance vs Precision
* **Text fields**: Include boolean search capability
* **Blob storage**:
  + Avoid large BLOBs
  + Store file paths instead

**Constraints**
* NOT NULL: Improve search performance
* VARCHAR(255): 8-bit length optimization
* ...

[2] **Index Optimization**

**Index Types**
* **B-Tree Index**: Default, range queries
  + elaborate
* **Hash Index**: Equality lookups only
* **Bitmap Index**: Low cardinality columns
  + elaborate
* **Composite Index**: Multi-column (order matters)
  + order of columns?

**Index Strategy**
* Covering indexes, Avoid table lookups
  + what?
* Index selective columns
* **Memory Trade**: More indexes = more memory, slower writes
* ...

[3] **Cache Optimization**

**Query Cache**
* Enable/disable based on workload
* Monitor Cache-hit ratio
* Handle Invalidation of cache
  + Is this not auto-provided?

**Connection Pooling**
* Optimize Pool Size
* Reuse connections
* Configure timeouts
* ...

[4] **Query Optimization**

**Join Optimization**
* Avoid expensive joins
  + what's less expensive than a JOIN?
  + If the Join is so expensive why not a materialized view?
* Denormalize for performance
  * Doesn't this defeat or at least erode the purpose of a database?
  * Would a materialized view or replication not accomplish the same goal?
* Optimize join order
  + It's a Set Theory engine. Does it not do this automatically?

**Partitioning**
* Horizontal partitioning: Split by rows
* Vertical partitioning: Split by columns
* Functional partitioning: Separate hot data

## 3_systems

```yaml
nodes:
  "single_db_system": {"label": "Single Database System"}
  "single_db_system.app_servers": {"class": "generic_node; multiple", "label": "Application Servers"}
  "single_db_system.database": {"class": "obj_db", "label": "Single Database"}
  "single_db_system.bottleneck": {"label": "BOTTLENECK", "class": "negative", "shape": "oval"}
  "read_replica_system": {"label": "Read Replica System"}
  "read_replica_system.app_servers": {"class": "generic_node; multiple", "label": "Application Servers"}
  "read_replica_system.master_db": {"class": "obj_db", "label": "Master DB (writes)"}
  "read_replica_system.read_replicas": {"class": "obj_db; multiple", "label": "Read Replicas"}
  "federation_system": {"label": "Federation System"}
  "federation_system.app_layer": {"label": "Application Layer (routing logic)"}
  "federation_system.user_db": {"class": "obj_db", "label": "User Database"}
  "federation_system.product_db": {"class": "obj_db", "label": "Product Database"}
  "federation_system.order_db": {"class": "obj_db", "label": "Order Database"}
  "sharding_system": {"label": "Sharding System"}
  "sharding_system.app_layer": {"label": "Application Layer (shard routing)"}
  "sharding_system.shard_key_hasher": {"label": "Shard Key Hasher", "shape": "diamond"}
  "sharding_system.shard_a": {"class": "obj_db", "label": "Shard A (users A-H)"}
  "sharding_system.shard_b": {"class": "obj_db", "label": "Shard B (users I-P)"}
  "sharding_system.shard_c": {"class": "obj_db", "label": "Shard C (users Q-Z)"}
edges:
  - {"from": "single_db_system.app_servers", "to": "single_db_system.database"}
  - {"from": "single_db_system.database", "to": "single_db_system.bottleneck", "invisible": true}
  - {"from": "read_replica_system.app_servers", "to": "read_replica_system.master_db"}
  - {"from": "read_replica_system.app_servers", "to": "read_replica_system.read_replicas"}
  - {"from": "read_replica_system.master_db", "to": "read_replica_system.read_replicas", "label": "replication"}
  - {"from": "federation_system.app_layer", "to": "federation_system.user_db", "label": "user queries"}
  - {"from": "federation_system.app_layer", "to": "federation_system.product_db", "label": "product queries"}
  - {"from": "federation_system.app_layer", "to": "federation_system.order_db", "label": "order queries"}
  - {"from": "sharding_system.app_layer", "to": "sharding_system.shard_key_hasher"}
  - {"from": "sharding_system.shard_key_hasher", "to": "sharding_system.shard_a", "label": "hash(user_id) % 3 = 0"}
  - {"from": "sharding_system.shard_key_hasher", "to": "sharding_system.shard_b", "label": "hash(user_id) % 3 = 1"}
  - {"from": "sharding_system.shard_key_hasher", "to": "sharding_system.shard_c", "label": "hash(user_id) % 3 = 2"}
```
<!-- TODO: what is with this weird blend of YAML and d2?-->

## 4_tuning

```yaml
nodes:
  "performance_issue": {"label": "Performance Issue", "shape": "oval"}
  "performance_issue.style": {"fill": "red"}
  "diagnostic_tools": {"label": "Diagnostic Tools"}
  "diagnostic_tools.benchmark": {"label": "Benchmark (ab, JMeter) # what tools? Why is it called benchmark?", "shape": "diamond"}
  "diagnostic_tools.profiler": {"label": "Profile (slow query log) # Why is it called Profile?", "shape": "diamond"}
  "diagnostic_tools.explain_plan": {"label": "Explain Plan (query execution) # Why call query execution \"Explain Plan\"?", "shape": "diamond"}
  "optimization_strategies": {"label": "Optimization Strategies"}
  "optimization_strategies.schema_optimization": {"label": "Schema Optimization [1]"}
  "optimization_strategies.index_optimization": {"label": "Index Optimization [2]"}
  "optimization_strategies.cache_optimization": {"label": "Cache Optimization [3]"}
  "optimization_strategies.query_optimization": {"label": "Query Optimization [4]"}
edges:
  - {"from": "performance_issue", "to": "diagnostic_tools.benchmark"}
  - {"from": "performance_issue", "to": "diagnostic_tools.profiler"}
  - {"from": "performance_issue", "to": "diagnostic_tools.explain_plan"}
  - {"from": "diagnostic_tools.benchmark", "to": "optimization_strategies.schema_optimization", "label": "1.schema issues"}
  - {"from": "diagnostic_tools.profiler", "to": "optimization_strategies.index_optimization", "label": "2.missing indexes"}
  - {"from": "diagnostic_tools.explain_plan", "to": "optimization_strategies.query_optimization", "label": "3.inefficient queries"}
  - {"from": "diagnostic_tools.profiler", "to": "optimization_strategies.cache_optimization", "label": "4.cache misses"}
```
<!-- TODO: what is with this weird blend of YAML and d2?-->

## TODO

- `1_rdbms`: TODO: replace styles and shapes with classes
- `2_scaling`: is this really a sequential relationship?

- `replication`: is this really a sequential relationship?
- `federation`: is this really a sequential relationship?
- `sharding`: is this really a sequential relationship?

## Related Links
