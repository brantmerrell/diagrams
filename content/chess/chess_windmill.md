# Chess Windmill

[chess_windmill.d2](./chess_windmill.d2)

## The position

Consider the example of the classic windmill:

```render d2
...@"./chess_windmill.d2".steps.0_init
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```

This is from the [chess.com article on tactics](https://www.chess.com/article/view/chess-tactics#windmill). The correct move from this position is Bf6, 

## The sacrifice

```render d2
...@"./chess_windmill.d2".steps."1.Bf6"
b5 -> h5: {
  class: edge_attack
}
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```

Which feels absolutely crazy because it results in the loss of a queen:

```render d2
...@"./chess_windmill.d2".steps."1...Qxh5"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
## The windmill

But this gives the rook and bishop joint access to the king:

```render d2
...@"./chess_windmill.d2".steps."2.Rxg7+"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."2...Kh8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```

And they can take turns threatening the king:

```render d2
...@"./chess_windmill.d2".steps."3.Rxf7+"
f6 -> h8: {
  class: edge_attack
}
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."3...Kg8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."4.Rg7+"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."4...Kh8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."5.Rxb7+"
f6 -> h8: {
  class: edge_attack
}
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."5...Kg8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."6.Rg7+"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."6...Kh8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."7.Rxa7+"
f6 -> h8: {
  class: edge_attack
}
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."7...Kg8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."8.Rg7+"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."8...Kh8"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."9.Rg5+"
f6 -> h8: {
  class: edge_attack
}
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."9...Kh7"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."10.Rxh5"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."10...Kg6"
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```
```render d2
...@"./chess_windmill.d2".steps."11.Rh3"
# why is this not a straight arrow?
_markdown: null
vars: {d2-config.dark-theme-id: 200}
```

## Related Links
