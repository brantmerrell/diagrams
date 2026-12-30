# make

[make.d2](./make.d2)

## Why Ctrl+C never reached the backend

When `hi make dev` is running in a background tmux pane, Ctrl+C goes to whichever pane has focus:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./make.d2".layers.1_tmux_focus
_markdown: null
_quality: null
```

Was pts/18 confirmed active *at the moment* of the failed Ctrl+C, or inferred after the fact because this Claude session's own pane is always active while being asked about it?

## No isolation even if it had arrived

Even a signal that did arrive wouldn't have reached every process the way you'd expect:

```render d2
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../classes"
classes: @"../../tags"
...@"./make.d2".layers.2_process_group
_markdown: null
_quality: null
```

Job control is what normally puts a backgrounded job in its own process group, so Ctrl+C (sent to the foreground group only) skips it. Dash never does this for a non-interactive recipe shell, so background and foreground share one group. A signal that actually reached pgid 243370 would have killed everything together, uvicorn and its worker included.

## The Makefile's own cleanup line is dead code

The recipe tried to clean up with `kill %1`. Dash can't resolve that:

```sh
dash -c 'sleep 50 & bg=$!; kill %1; kill "$bg"'
```

```
kill %1         -> "No such process" (exit 1)
kill <real pid> -> succeeds (exit 0)
```

Dash has no %-jobspec table outside interactive monitor mode. `kill %1` in the Makefile never killed the backgrounded uvicorn, on any run, regardless of pane focus.

## Fix

```makefile
dev:
	docker-compose up -d
	trap 'kill 0' EXIT; \
	cd backend && .venv/bin/uvicorn app.main:app --reload & \
	cd frontend && npm run dev
```

`trap 'kill 0' EXIT` fires on normal exit and on the shell's default termination from an unhandled INT/TERM, sending the signal to pgid 0 (the caller's own group), which already contains every process here, since dash never splits them out. It replaces the dead `kill %1` line.

This only helps once the signal is actually delivered. It does not fix the tmux pane-focus miss, which is a separate, unrelated failure mode (see the first section).

## Wikipedia links

- [Pseudoterminal - pty, pts](https://en.wikipedia.org/wiki/Pseudoterminal)
- [Process group](https://en.wikipedia.org/wiki/Process_group)
- [signal](https://en.wikipedia.org/wiki/Signal_(IPC))
- [Job control - job control, pgid](https://en.wikipedia.org/wiki/Job_control_(Unix))
- [Almquist shell - dash](https://en.wikipedia.org/wiki/Almquist_shell)
- [Make - recipe, target](https://en.wikipedia.org/wiki/Make_(software))
- [ASGI - uvicorn](https://en.wikipedia.org/wiki/Asynchronous_Server_Gateway_Interface)
- [vite](https://en.wikipedia.org/wiki/Vite_(software))
