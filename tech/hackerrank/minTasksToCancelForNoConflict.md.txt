# minTasksToCancelForNoConflict

[minTasksToCancelForNoConflict.d2](./minTasksToCancelForNoConflict.d2)

## Itertools

Map each digit to its keypad letters, then take their Cartesian product:

```render d2
**.style.text-transform: none
direction: down
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./minTasksToCancelForNoConflict.d2".layers.1_itertools
_markdown: null
_quality: null
```

```python
def minTasksToCancelForNoConflict(digits):
    import itertools
    phone_keys = [
        '0', '1', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'
    ]
    my_map = []
    for digit in digits:
        my_map.append(phone_keys[int(digit)])
    output = []
    for m in itertools.product(*my_map):
        output.append(''.join(m))
    return(output)
```

## DFS

Build each combination one digit at a time, depth first:

```render d2
**.style.text-transform: none
direction: down
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./minTasksToCancelForNoConflict.d2".layers.2_dfs
_markdown: null
_quality: null
```

```python
def minTasksToCancelForNoConflict(digits):
    if not len(digits):
        return []
    keypad_map = {
        '0': ['0'],
        '1': ['1'],
        '2': ['a', 'b','c'],
        '3': ['d', 'e', 'f'],
        '4': ['g', 'h', 'i'],
        '5': ['j', 'k', 'l'],
        '6': ['m', 'n', 'o'],
        '7': ['p', 'q', 'r', 's'],
        '8': ['t', 'u', 'v'],
        '9': ['w', 'x', 'y', 'z']
    }
    result = []
    path = []
    def dfs(depth_i):
        if depth_i == len(digits):
            result.append(''.join(path))
            return
        for ch in keypad_map[digits[depth_i]]:
            path.append(ch)
            dfs(depth_i + 1)
            path.pop()
    dfs(0)
    return result
```

## Erratum

The name HackerRank gives this exercise, and the function it asks for, is `minTasksToCancelForNoConflict`. That name describes a scheduling problem. The link below has the slug `lexicographical-letter-combinations-phone-digits`, and the solutions above generate the letter combinations for a string of phone digits. The name is kept as HackerRank has it, so the mismatch stays visible.

## Related Links
- [Hackerrank Exercise](https://www.hackerrank.com/contests/software-engineer-prep-kit/challenges/lexicographical-letter-combinations-phone-digits/problem)
