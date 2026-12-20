# ports

[ports.d2](./ports.d2)

Problem:
```render d2
...@"./ports.d2".steps.0_problem
```

Static Solution:

```render d2
...@"./ports.d2".steps.1_static_solution
```
Dynamic Solution:
```render d2
...@"./ports.d2".steps.2_dynamic_solution
```
Ephemeral Protocol:
```render d2
...@"./ports.d2".steps.3_ephemeral_protocol
```

Service Discovery Pattern:
```render d2
...@"./ports.d2".steps.4_service_discovery_pattern
```

## Notes

- dev_server's own port has no in-diagram caller, so it needs discovery but no handoff.

The generic pattern each concrete app in the `dynamic` step follows. One frontend, one backend, one handoff script - shown once, in the abstract, instead of repeating this explanation for diagrams/hi/my-chess individually.

## Related Links
- [service-discovery.md](../design-patterns/service-discovery.md)
