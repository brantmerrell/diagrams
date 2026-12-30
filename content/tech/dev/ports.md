# ports

[ports.d2](./ports.d2)

## Problem

When running multiple apps as a developer, there is a conflict of ports. Here, two frontends want `:5173` and two backends want `:8000`:

```render d2
...@"./ports.d2".steps.0_problem
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

## Static solution

The static solution is to pre-configure the ports for each application:

```render d2
...@"./ports.d2".steps.1_static_solution
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

## Dynamic solution

A more dynamic solution is to make an ephemeral request to port 0 from each application:

```render d2
...@"./ports.d2".steps.2_dynamic_solution
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

## Ephemeral protocol

This can be called the _ephemeral protocol_ and visualized like so:

```render d2
...@"./ports.d2".steps.3_ephemeral_protocol
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

## Service discovery pattern

And more broadly described as a _service discovery pattern_:

```render d2
...@"./ports.d2".steps.4_service_discovery_pattern
_markdown: null
_quality: null
vars: {d2-config.dark-theme-id: 200}
```

## Notes

* dev_server's own port has no in-diagram caller, so it needs discovery but no handoff.
* The generic pattern each concrete app in the `dynamic` step follows. One frontend, one backend, one handoff script - shown once, in the abstract, instead of repeating this explanation for diagrams/hi/my-chess individually.
* I've since added _port caching_ so an app's port doesn't change every time I restart it

## Related Links
- [service-discovery.md](../design-patterns/service-discovery.md)
