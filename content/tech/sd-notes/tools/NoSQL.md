# NoSQL

[NoSQL.d2](./NoSQL.d2)

## NoSQL comparison

The four main NoSQL database types compared:

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./NoSQL.d2".layers.1_nosql_comparison
_markdown: null
_quality: null
```

## Notes

[1] **Key-Value Store: use cases**

* Session Storage/caching
* Configuration
* Real-time Data

[2] **Key-Value Store: examples**

* Redis
* DynamoDB
* Memcached

[3] **Document Store: use cases**

* Content Management
* Product Catalogs
* User Profiles

[4] **Document Store: examples**

* MongoDB
* CouchDB
* Elasticsearch

[5] **Wide Column Store: use cases**

* Large Datasets
* Time Series Data
* IoT Applications

[6] **Wide Column Store: examples**

* Cassandra
* HBase
* BigTable

[7] **Graph Database: use cases**

* Social Networks
* Recommendation Engines
* Fraud Detection

[8] **Graph Database: examples**

* Neo4j
* Amazon Neptune
* ArangoDB

[9] **CAP Theorem**

* consistency: All nodes see same data
* availability: System remains operational
* partition_tolerance: System continues despite network failures

Since the CAP theorem claims that only 2 of these are possible, which two are possible in this case (NoSQL?)

[10] **BASE Properties**

* Basically Available: System guarantees availability
* Soft State: State may change over time
* Eventual Consistency: System becomes consistent eventually

BASE vs ACID

## TODO

TODO:

- CAP theorm gets its own diagram (design patterns?) and import into layer
- BASE properties get their own diagram (design patterns?) and import into layer

## Related Links
