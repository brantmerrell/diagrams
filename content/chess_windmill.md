## Chess Windmill

[chess_windmill.d2](./chess_windmill.d2)

Consider the example of the classic windmill:

```render d2
...@"./chess_windmill.d2".steps.0_init
```
This is from https://www.chess.com/article/view/chess-tactics#windmill. The correct move from this position is Bf6, 

```render d2
...@"./chess_windmill.d2".steps."1.Bf6"
b5 -> h5: {
  class: edge_attack
}
```

Which feels absolutely crazy because it results in the loss of a queen:

```render d2
...@"./chess_windmill.d2".steps."1...Qxh5"
```
But this gives the rook and bishop joint access to the king:

```render d2
...@"./chess_windmill.d2".steps."2.Rxg7+"
```
```render d2
...@"./chess_windmill.d2".steps."2...Kh8"
```

And they can take turns threatening the king:

```render d2
...@"./chess_windmill.d2".steps."3.Rxf7+"
f6 -> h8: {
  class: edge_attack
}
```
```render d2
...@"./chess_windmill.d2".steps."3...Kg8"
```
```render d2
...@"./chess_windmill.d2".steps."4.Rg7+"
```
```render d2
...@"./chess_windmill.d2".steps."4...Kh8"
```
```render d2
...@"./chess_windmill.d2".steps."5.Rxb7+"
f6 -> h8: {
  class: edge_attack
}
```
```render d2
...@"./chess_windmill.d2".steps."5...Kg8"
```
```render d2
...@"./chess_windmill.d2".steps."6.Rg7+"
```
```render d2
...@"./chess_windmill.d2".steps."6...Kh8"
```
```render d2
...@"./chess_windmill.d2".steps."7.Rxa7+"
f6 -> h8: {
  class: edge_attack
}
```
```render d2
...@"./chess_windmill.d2".steps."7...Kg8"
```
```render d2
...@"./chess_windmill.d2".steps."8.Rg7+"
```
```render d2
...@"./chess_windmill.d2".steps."8...Kh8"
```
```render d2
...@"./chess_windmill.d2".steps."9.Rg5+"
f6 -> h8: {
  class: edge_attack
}
```
```render d2
...@"./chess_windmill.d2".steps."9...Kh7"
```
```render d2
...@"./chess_windmill.d2".steps."10.Rxh5"
```
```render d2
...@"./chess_windmill.d2".steps."10...Kg6"
```
```render d2
...@"./chess_windmill.d2".steps."11.Rh3"
# why is this not a straight arrow?
```
