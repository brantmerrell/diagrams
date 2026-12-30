# NoSQL

[NoSQL.d2](./NoSQL.d2)

In its current state, the contents of the NoSQL .d2 and .md files make a strong case for why AI and humans need to work together. 

The diagram layer breaks the contents into four unconnected pieces:

* Key-value store
* Document Store
* Wide Column Store
* Graph Database

Since these are disconnected from each other, there's no reason for them to share a diagram. Since only the Graph Database has anything that connects to anything else, there's no reason for the other three to _be_ diagrams - at least not in their current form. 

It would take me a significant amount of thinking (both interactive with the diagrams and away from my screen) to figure out how this _should_ be depicted, but I can quite clearly see it shouldn't be depicted in the way that it is.

<!-- TODO: this was built with help from a much earlier version of Claude, and styled by a younger version of the author, so have Claude re-style this material so we can proceed based on its current capabilities -->

## NoSQL comparison

The four main NoSQL database types compared:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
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

- CAP theorm gets its own diagram and import into layer
- BASE properties get their own diagram (design patterns?) and import into layer
- ACID properties get their own diagram (design patterns?) and import into layer


## Related Links
