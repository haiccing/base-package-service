# test/types/

The package's core type checked with the engine, and the records of its topic against it.

The type is in [types/](../../types/): `service-state`. No mrepo is
built: what the module writes is checked against the type at build
time, by compatibility (`base-docs-avro`, "Build time and runtime
apart").

## What it checks

- **The type**: a valid schema, named by its package, its name its URI,
  a `doc` on it and on every field; the state alone.
- **Its own record**: the service state's first record, as its
  structure lays it (`mrepo/runtime/service-state/first.json`): its
  topic, no offset, its value's type this one by URI; its value
  compatible with the type, and valid.
- **What `moveTo` writes** (`mrepo-base-service`), through the
  package's own `initialise`: a record after the first, its value's type
  named, its value compatible.
- **The records whole**: against `service-state/record`, composed from
  the runtime package's `record` (its list carries it), read from that
  package's bundle in the sources (`SOURCES`, set by the pre-release);
  skipped without them.
