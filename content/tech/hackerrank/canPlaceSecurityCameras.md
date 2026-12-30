# canPlaceSecurityCameras

[canPlaceSecurityCameras.d2](./canPlaceSecurityCameras.d2)

## Solution

Backtracking one row at a time: sets track the columns and both diagonals already holding a camera, and a square is skipped if it is blocked or attacked:

```render d2
**.style.text-transform: none
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes.d2"
classes: @"../../tags.d2"
...@"./canPlaceSecurityCameras.d2".layers.1_backtracking
_markdown: null
_quality: null
```

```python
def canPlaceSecurityCameras(N, grid):
    cols=set()
    diag_used=set()
    anti_diag_used=set()

    def backtrack(row): 
        if row==len(grid):
            return True
        for col in range(len(grid)): 
            if grid[row][col]==1 or col in cols or (row+col) in diag_used or (row-col) in anti_diag_used: 
                continue
            cols.add(col)
            diag_used.add(row+col)
            anti_diag_used.add(row-col)
            if backtrack(row+1):
                return True
            cols.remove(col)
            diag_used.remove(row+col)
            anti_diag_used.remove(row-col)
        return False
    return backtrack(0)
```

## Related Links
- [Hackerrank Exercise](https://www.hackerrank.com/contests/software-engineer-prep-kit/challenges/place-n-cameras-no-conflict-blocked-grid/problem)
