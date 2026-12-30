# zombie-processes

[zombie-processes.d2](./zombie-processes.d2)

## Spawn

How zombie processes come to be:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./zombie-processes.d2".layers.0_spawn
direction: right
_markdown: null
_quality: null
```
Confirmed on a live session: `node server.js`, every `d2 -w child`, `vite` and `esbuild` all share ONE process group (pgid = bun run start's own pid). Before the fix, nothing ever told a watcher to stop when the frontend navigated to a different diagram, so each view leaked one process for the life of the server, and a fast revisit could orphan the previous process from the tracking Map before it had actually exited (see stopWatcher in server.js).

## Ctrl C

Why CTRL + C doesn't prevent Zombie processes:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./zombie-processes.d2".layers.1_ctrlc
```
Measured directly: d2 does catch SIGINT ("received signal interrupt: shutting down...") and exits roughly 1-2s later, and every process here shares the terminal's foreground process group, so the signal reaches all of them without node forwarding anything. Before the fix, node itself had no SIGINT/SIGTERM handler at all - it just died instantly, leaving cleanup entirely to the OS delivering the same signal to the rest of the group by luck, not by design.

## Wrong Pane

Claude was asked to investigate and claimed we were using the wrong tmux pane:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./zombie-processes.d2".layers.2_wrong_pane
```
Same failure mode already diagrammed for the hi/make setup (see dev/make.d2, layer 1): tmux routes a keystroke to whichever pane has focus, not to the pane the user means to target. If bun run start is running in a background pane, Ctrl+C typed in the active pane never reaches pgid 2114546 at all - the whole tree, including every already-leaked d2 -w process, just keeps running.

## Fix

Server.js:
```js
function stopWatcher(diagramPath) {
  const proc = watchProcesses.get(diagramPath)
  if (!proc) return
  watchProcesses.delete(diagramPath)
  const forceKillTimer = setTimeout(() => {
    if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL')
  }, 3_000)
  proc.once('exit', () => clearTimeout(forceKillTimer))
  proc.kill('SIGTERM')
}
process.on('SIGINT', () => { stopAllWatchers(); process.exit(0) })
process.on('SIGTERM', () => { stopAllWatchers(); process.exit(0) })
```

Hook cleanup in renderer:

```js
fetch('/api/tech/unwatch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ diagramPath: dp }),
  keepalive: true,
})
```

Fixes the accumulation itself (leaving a diagram now stops its watcher immediately) and makes the server's own shutdown path forceful (SIGKILL fallback after 3s). Doesn't fix the tmux pane-focus miss in layer 3 - that's a terminal-routing problem, not a process-lifecycle one.

## Related Links


