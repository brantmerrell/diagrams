# application_layer

[application_layer.d2](./application_layer.d2)

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./application_layer.d2".layers.1_microservices_pattern
```

```render d2
vars: @"../../vars/system-design.d2"
classes: @"../../../classes"
classes: @"../../../tags"
...@"./application_layer.d2".layers.2_unsorted
```

- [microservices.md](../../design-patterns/microservices.md)

## Notes

[1] **Monolithic Architecture**

# Asynchronism
## Benefits
* Improved user experience (non-blocking)
* Better resource utilization
* Fault tolerance and resilience
## Implementation Approaches
* **Message Queues**: Decouple producers/consumers
* **Event Streaming**: Real-time data processing
* **Background Jobs**: Long-running tasks
* **WebSockets**: Bidirectional real-time communication

[2] **Monolithic Architecture: scaling patterns**

* **Horizontal**: Add more servers
* **Vertical**: Add more power to existing servers
* **Auto-scaling**: Dynamic resource allocation
* **Load distribution**: Spread work across instances

## TODO

TODO:

- Asynchonism and Scaling Patterns can each be their own diagram
- Link to the diagrams for asynchronism and scaling patterns
- Microservices and Monolithic can be their own layers
