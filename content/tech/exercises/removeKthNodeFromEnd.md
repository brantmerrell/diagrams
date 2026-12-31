# removeKthNodeFromEnd

[removeKthNodeFromEnd.d2](./removeKthNodeFromEnd.d2)

## Context

The input is read from stdin and loaded into a `SinglyLinkedList` with `insert_node`; the result is printed with `print_singly_linked_list`. Only the middle step, `removeKthNodeFromEnd`, is left to write:

```render d2
direction: down
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./removeKthNodeFromEnd.d2".layers.1_context
_markdown: null
_quality: null
```

## Solution

Copy the list into an array, pop the element `k` from the end, and rebuild the list from the array:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./removeKthNodeFromEnd.d2".layers.2_solution
direction: right
_markdown: null
_quality: null
```

## Cases

The example and the two samples from the problem page:

```render d2
direction: down
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./removeKthNodeFromEnd.d2".layers.3_cases
_markdown: null
_quality: null
```

## Iterator pattern

`print_singly_linked_list` walks the list as an [iterator](../design-patterns/iterator.md): `head` is the first node, `while node:` is `hasNext()` and `node = node.next` is `next()`:

```render d2
direction: down
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./removeKthNodeFromEnd.d2".layers.4_iterator_pattern
_markdown: null
_quality: null
```

## Notes

[1] **head**

* initialized as SinglyLinkedList
* iteratively constructed using insert_node

[2] **array**

* initialized as empty
* iteratively constructed

[3] **Result**

* logic & syntax based on main
* simply reconstructs from array

## Related Links
- [Hackerrank Exercise](https://www.hackerrank.com/contests/software-engineer-prep-kit/challenges/one-pass-removal-kth-from-end/problem)
- [iterator.md](../design-patterns/iterator.md)
