Consider the example of the classic windmill:

```render d2
...@"chess_windmill.d2"
```
This is from https://www.chess.com/article/view/chess-tactics#windmill. The correct move from this position is Bf6:


```render d2
...@"chess_windmill.d2"
vars: {
  d2-config: {
    layout-engine: elk
  }
}
g5.label: null
f6: {...${whitepiece}; ...${bishop}}
g5.c -> f6: {
  style: {
    stroke: Yellow
    stroke-width: 5
  }
}
```

Which feels absolutely crazy because it results in the loss of a queen:

```render d2
...@"chess_windmill.d2"
g5.label: ""
f6: {...${whitepiece}; ...${bishop}}
b5.label: null
h5: {
  ...${blackpiece};
  ...${queen}
}
b5.c -> h5: { style: { stroke: Yellow; stroke-width: 5 } }
```
But this gives the rook and bishop joint access to the king:

```render d2
...@"chess_windmill.d2"
g5.label: null
f6: {...${whitepiece}; ...${bishop}}
b5.label: null
h5: {
  ...${blackpiece};
  ...${queen}
}
g7: {
  ...${whitepiece};
  ...${rook}
}
g3.label: null
g3.c -> g7: { style: { stroke: Yellow; stroke-width: 5 } }
g8.c -> h8.c: { style: { stroke: Crimson; stroke-width: 5 } }
```

And they can take turns threatening the king:

```render d2
...@"chess_windmill.d2"
g5.label: null
f6: {...${whitepiece}; ...${bishop}}
b5.label: null
g7.label: null
g8.label: null
h5: {
  ...${blackpiece};
  ...${queen}
}
f7: {
  ...${whitepiece};
  ...${rook}
}
h8: {
  ...${blackpiece};
  ...${king}
}
g3.label: null
g7.c -> f7.c: { style: { stroke: Yellow; stroke-width: 5 } }
g8.c -> h8.c: { style: { stroke: Yellow; stroke-width: 5 } }
f6.c -> h8.c: { style: { stroke: Crimson; stroke-width: 5 } }
```

