# types/

The core type the service package declares, an AVRO schema.

| type | |
|---|---|
| `service-state.avsc` | `haiccing.basePackageService.serviceState`. An mrepo's service state, `{ state }`: the value of its runtime layer's service state topic (`/runtime/service-state`), its latest record the state now. |

Named by its URI in data names, a `doc` on it and on every field. A
record of the topic carrying it is a composition, named by the rule, not
declared: `haiccing/base-package-service/service-state/record`, the
runtime package's `record` with a `service-state` value; its variant laid
by the runtime package in every mrepo (`avro/variants/runtime/service-state`).

## Design

- **Written with**: `mrepo-base-service`, `moveTo`, a record after the
  latest (`next`), by code made for it, no schema held at runtime; the
  first laid from `mrepo/runtime/service-state/first.json`. That both
  are of this type is checked at build time, in this package's `types`
  test, by compatibility (`base-docs-avro`, "Build time and runtime
  apart").
