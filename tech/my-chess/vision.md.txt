# Vision

Currently, the my-chess monorepo has two active apps and a blender app in development:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.dark-theme-id: 200; d2-config.layout-engine: elk}
direction: down
_lichess: {
  label: lichess.org
  icon: ../../icons/lichess.png
}
_frontend: {
  label: Ascii Chess TS
  icon: ../../icons/typescript.png
  notes: |md
  ## Frontend web app
  * option to play on lichess (flaky)
  * pulls daily puzzles from ChessCom & LiChess
  * explores various connectors (adjacencies, links, etc...)
  * emphasis on "ascii" has declined with time
  * it largely serves as a sandbox
  |
}
_prototype: {
  label: Prototype (Shiny)
  notes: |md
  * Written in R, frontend Shiny framework
  * Originally relied on `library(RChess)`
  * Adapted to use `reticulated` for `python-chess` access
  * Leans heavily _ascii_
  |
}
_backend: {
  label: Connector
  icon: ../../icons/python.svg
  notes: |md
  * hosted as REST API
  * provides 
  |
}
_blender: {
  label: Blender Renderer
  icon: ../../icons/blender.png
  notes: |md
  * opens Blender for development, not users
  * expands into stacked/layered view of connection options
  |
}
_frontend -- _backend
_blender -- _backend
_frontend -- _lichess
```

However, this is not particularly usable. The Ascii Chess TS app allows rapid games on lichess and 

the vision for my chess offerings is a bit more like this:

```render d2
_backend: {
  label: Connector
  icon: ../../icons/python.svg
  notes: |md
  * hosted as REST API
  * provides 
  |
}
vars: @"../../vars.d2"
vars: {d2-config.dark-theme-id: 200; d2-config.layout-engine: elk}
_preview: {
  label: Preview
  icon: ../../icons/typescript.png
  notes: |md
  ## Preview Window
  Provides d3.js views of games in terminal
  |
}
_browser: {
  label: Browser
  _extension: {
    label: Browser Extensions
    notes: |md
    * d3 views of games in browser
    * sends data to connector for vizualization info
    |
  }
}
_terminal: {
  label: Ascii Chess Terminal
  notes: |md
  ## Terminal
  * shows actual "ascii" chessboard
  * launches ascii custom views as shown in \
    R Shiny Prototype
  * can play games on lichess
  |
}
_browser._extension -- _backend
_terminal -> _preview: {
  label: launch
}
```
-
-
-
-
-
-
