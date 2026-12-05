# mrepo/

The service protocol's part of an mrepo's structure: the service state, booted, and its hooks.

- **`runtime/service-state/first.json`**: the service state's first
  record, `booted` (below).
- **No commission**: deployed alone, this package is a plain mrepo,
  brought into service by whoever deployed it (`service/initialise`,
  then `service/start`).
- **Its hooks** (`runtime/hooks/`): at `boot`, `haici`, `help`,
  `info`, `runtime` and `service` activated; at `initialise`, its info extracted.
- **Its packages** (`packages/.layer.json`): the runtime, the info
  protocol, the help protocol, the haici protocol, the protocol
  protocol, and this package last.

## Runtime config

The service state's first record, `runtime/service-state/first.json`,
laid (its `offset` null, given as it is laid; its timestamp when it was
written), its value `{ "state": "booted" }`, of this package's type
`service-state`, named in its headers (`headers.valueType`): the first
of its topic, whose latest record is the state now, a move a record
appended (`mrepo-base-service`).

The link to the schema registry, `avro/registry/link/first.json`, a
laid record (of the runtime package's type `link`, `{ "uri":
"local/avro-registry" }`), and its links' index, `links/first.json`, a
laid record (a `link-index`, its registry link in it), are its setup's
the same way: laid in when this package is the one deployed.

The state and the hooks (one record as they are laid, the hooks
topic's) are runtime config: laid in only when this
package is the one deployed, the last of its own list. Linked into
another package's list, such as a component's, they are not laid in, and
that package states its own.
