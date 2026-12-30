# iterator

[iterator.d2](./iterator.d2)

## Iterator

Provides sequential access to the elements of an aggregate object without exposing its underlying representation. Used here to describe walking a singly linked list node-by-node without the caller needing to know about `.next` pointers directly.

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
direction: right
...@"./iterator.d2".layers.1_pattern
_markdown: null
_quality: null
```

The client only calls `hasNext()`/`next()` on the iterator — it never touches the aggregate's internal storage directly, the same way `print_singly_linked_list` walks `node = node.next` without the caller needing to know how `SinglyLinkedList` stores its nodes.

## Related Links

- [removeKthNodeFromEnd.md](../hackerrank/removeKthNodeFromEnd.md)
