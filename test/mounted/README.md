# test/mounted/

The package's own test: its protocol as it is mounted, its state and its hooks, without an mrepo.

The package's `protocol.js` is what a runtime loads. It is loaded here
and checked with what the package's structure brings; each action is run
on a minimal execution in memory, over the package's own service state
(its topic's first record, as it lays it, stamped) and hooks.

## What it checks

- **What it provides**: one protocol, `service`, with a function for
  every action configured and no other.
- **Its config, value by value**: the four actions at the mrepo itself,
  each in the states that allow it, the state it leads to among them (a
  repeat, idempotent); no argument, no target, no default.
- **Its config in effect**: a request checked on each state: allowed
  only where the action names the state, refused with the state it is in;
  not offered anywhere but the mrepo itself; refused when not activated.
- **Its structure**: the state an mrepo it defines starts in, `booted`,
  the first record of its service state topic (`runtime/service-state`,
  laid: its offset null, its value's type named); its list of packages,
  itself last.
- **Its hooks, file by file**: at boot `info`, `runtime` and `service`
  activated; on `initialise` the info extracted; none on the other
  transitions. A hook file that is not named in the test fails it.
- **Its actions**: `initialise` runs the package's own hook first, as the
  mrepo's own, then moves the state; `start`, `stop` and `shutdown` move
  it, each move a record appended to the topic after its latest; hooks a defining package drops in run on their own transition, in
  name order; a hook that fails leaves the state where it was.
- **Nothing forgotten**: the last test fails when the config names an
  action that was not run here, or one that wrote nothing into the
  request's log as it ran.

## Not here

The service in a running mrepo: its actions requested through the inbox,
the door it opens and closes for the other protocols, a failing hook's
writes rolled back by the execution. That needs a test mrepo; until this
package has one, it is covered by the boot component's test and the
`haicc` command's.
