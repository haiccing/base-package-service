// The package's protocol as it is mounted: its protocol.js, what a runtime
// loads, its config value by value and in effect (the request check, on
// each state), what its structure brings (the state it starts in, its list
// of packages, its hooks, file by file), and each action run on a minimal
// execution, in memory, over the package's own state file and hooks. No
// mrepo is built. Every action the config names must be run here, and
// every hook file the package brings must be named here: the last tests
// fail when one was left out.
import test from '../../modules/node_modules/brittle/index.js'
import { readFileSync, readdirSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname } from '../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import { check, SERVICE_STATE, HOOKS as HOOKS_TOPIC, hooksRecord } from '../../modules/pear-full-square/mrepo-base-request/index.js'
import { pathOf, latest } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import * as mounted from '../../protocol.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const json = (...p) => JSON.parse(readFileSync(join(pkg, ...p), 'utf8'))
const ran = new Set()
// an action that wrote into the execution's log as it ran: every one must
const logged = new Set()
const act = async (name, exec) => {
  ran.add(name)
  const before = exec.entries?.length ?? 0
  // (one refused has logged too, before it threw)
  try { return await mounted.actions.service[name](exec, { uri: ['.'] }) } finally { if ((exec.entries?.length ?? 0) > before) logged.add(name) }
}

// The hooks the package brings, as they are in its structure: by
// <transition>/<name>, each its command.
const hooksDir = join(pkg, 'mrepo', 'runtime', 'hooks')
const brought = {}
for (const f of existsSync(hooksDir) ? readdirSync(hooksDir).sort() : []) readFileSync(join(hooksDir, f), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).forEach((l, i) => { brought[`${f.replace(/\.haicc$/, '')}/${i + 1}`] = l.split(/\s+/) })

// An execution as an action sees it: the runtime layer's files by URI (the
// state, its topic's first record, as the package lays it, stamped; the
// hooks), the commands it is asked to run kept in order.
const FIRST = json('mrepo', 'runtime', 'service-state', 'first.json')
const LAID = pathOf(SERVICE_STATE, 1795312345678)
function execution (state, hooks = brought) {
  const files = { [LAID]: Buffer.from(JSON.stringify({ ...FIRST, offset: 1795312345678, value: { state } })) }
  // its hooks as they are laid: one record, the document by transition
  { const texts = {}; for (const [name, command] of Object.entries(hooks)) { const tr = name.split('/')[0]; texts[tr] = (texts[tr] ?? '') + command.join(' ') + '\n' } if (Object.keys(texts).length) files[pathOf(HOOKS_TOPIC, 1795312345600)] = Buffer.from(JSON.stringify(hooksRecord(texts, 1795312345600))) }
  const waited = []
  const writes = []
  const exec = {
    read: async uri => { if (!(uri in files)) throw new Error(`nothing at ${uri}`); return files[uri] },
    // the rest of an execution context, standing in: a file that may not
    // be there, the log (kept: entries), a step run as it is
    find: async function (p) { try { return await this.read(p) } catch { return null } },
    log: function (level, event, line) { if (typeof line !== 'string') throw new Error('not a log entry: a line'); (this.entries ??= []).push({ level, event, line }) },
    step: async function (event, line, fn, level = 'verbose') { const r = await fn(); (this.entries ??= []).push({ level, event, line: typeof line === 'function' ? line(r) : line }); return r },
    select: async pattern => Object.keys(files).filter(p => p.startsWith(pattern.slice(0, -1))).map(p => [p, {}]),
    // a URI read logically, as exec.xpath answers (its XPathRequest): a
    // topic's records from the latest back, each its contents on content()
    xpath: async uri => {
      const topic = `/${uri.slice(0, -2)}`
      const names = Object.keys(files).filter(p => p.startsWith(`${topic}/`)).sort().reverse()
      return { metadata: () => ({ logical: { mode: 'logical' } }), take: async n => names.slice(0, n).map(p => ({ at: p, kind: 'file', content: async () => JSON.parse(files[p].toString()) })) }
    },
    put: (uri, bytes) => { writes.push(uri); files[uri] = Buffer.from(bytes) },
    runtime: { dir: '/x', uri: 'local/x' },
    resumed: null,
    // a job waited for: kept, its lines the runtime's to run; none here
    wait: job => { waited.push(job); return null },
  }
  const now = () => JSON.parse(files[Object.keys(files).filter(p => p.startsWith(`${SERVICE_STATE}/`)).sort().at(-1)].toString()).value.state
  return { exec, waited, writes, now }
}

test('what it provides: one protocol, service, its config and its actions', (t) => {
  t.alike(Object.keys(mounted.protocols), ['service'], 'the package provides the service protocol, and no other')
  t.alike(Object.keys(mounted.actions), ['service'])
  t.alike(Object.keys(mounted.actions.service).sort(), Object.keys(mounted.protocols.service.actions).sort(), 'a function for every action configured, and no other')
})

test('its config, value by value: each action at the mrepo itself, in the states that allow it', (t) => {
  const cfg = mounted.protocols.service
  t.is(cfg.package, 'haiccing/base-package-service', 'the package that brings it')
  t.ok(cfg.description, 'its description')
  t.alike(Object.keys(cfg).sort(), ['actions', 'description', 'package'], 'nothing else: no default action')
  t.alike(Object.fromEntries(Object.entries(cfg.actions).map(([n, a]) => [n, a.states])), { initialise: ['booted', 'initialised', 'started'], start: ['initialised', 'started'], stop: ['started', 'initialised'], shutdown: ['initialised', 'booted'] }, 'the state machine: booted, initialised, started, and back; each also in the state it leads to (or past it): a repeat, idempotent')
  for (const [name, a] of Object.entries(cfg.actions)) {
    t.alike(a.uris, ['.'], `${name}: at the mrepo itself, nowhere else`)
    t.ok(a.description, `${name}: its description`)
    t.alike(Object.keys(a).sort(), ['description', 'states', 'uris'], `${name}: nothing else: no argument, no target`)
  }
})

test('its config in effect: a request checked on each state, allowed only where the action names it', (t) => {
  const protocols = mounted.protocols
  const active = { service: protocols.service }
  // (a repeat allowed: in the state an action leads to, or past it)
  const allowed = { booted: ['initialise', 'shutdown'], initialised: ['initialise', 'shutdown', 'start', 'stop'], started: ['initialise', 'start', 'stop'] }
  for (const [state, can] of Object.entries(allowed)) {
    const now = Object.keys(protocols.service.actions).filter(action => check({ protocol: 'service', action, uri: ['main', '.'] }, { service: { state }, protocols, active }) === null).sort()
    t.alike(now, can, `${state}: ${can.join(', ')} allowed, the others refused`)
  }
  t.is(check({ protocol: 'service', action: 'start', uri: ['main', '.'] }, { service: { state: 'booted' }, protocols, active }), 'not now: service start (the service is booted)', 'a refusal says the state the service is in')
  t.is(check({ protocol: 'service', action: 'start', uri: ['main', 'host'] }, { service: { state: 'initialised' }, protocols, active }), 'not offered: service start at host', 'anywhere but the mrepo itself: not offered')
  t.is(check({ protocol: 'service', action: 'start', uri: ['main', '.'] }, { service: { state: 'initialised' }, protocols }), null, 'nothing of activation: no gate for now, the state alone')
})

test('its structure: the state it starts in, and its list of packages', (t) => {
  t.alike([FIRST.topic, FIRST.offset, FIRST.headers.valueType, FIRST.value], ['/runtime/service-state', null, 'haiccing/base-package-service/service-state', { state: 'booted' }], 'an mrepo it defines starts booted: its service state topic\'s first record, laid (its offset given as it is laid)')
  const list = json('mrepo', 'packages', '.layer.json').packages
  t.alike(list, ['haiccing/base-package-runtime', 'haiccing/base-package-info', 'haiccing/base-package-help', 'haiccing/base-package-haici', 'haiccing/base-package-protocol', 'haiccing/base-package-service'], 'deployed alone: the runtime, info, help, haici, the protocol protocol, itself last')
})

// The hooks it brings, each named here with its command: deployed alone,
// what the mrepo offers from its boot, and what its initialise does.
const HOOKS = {
  'boot/1': ['protocol/activate', '.', 'haici'],
  'boot/2': ['protocol/activate', '.', 'help'],
  'boot/3': ['protocol/activate', '.', 'info'],
  'boot/4': ['protocol/activate', '.', 'runtime'],
  'boot/5': ['protocol/activate', '.', 'service'],
  'initialise/1': ['info/extract']
}

test('its hooks, file by file: at boot info, runtime and service activated; on initialise the info extracted', (t) => {
  t.alike(brought, HOOKS, 'each hook file, its transition, each line its command; none that is not named here')
  t.absent(Object.keys(brought).some(n => /^(start|stop|shutdown)\//.test(n)), 'none on start, stop or shutdown: deployed alone it has no door to open')
})

test('initialise: its hook file there, the request waits for its lines; resumed, the state moved', async (t) => {
  const { exec, waited, writes, now } = execution('booted')
  t.is(await act('initialise', exec), null, 'it waits: its lines run by the runtime, through the mrepo\'s own inbox')
  t.alike([waited.length, now(), writes], [1, 'booted', []], 'one job; the state not moved yet, nothing written')
  t.alike(await act('initialise', { ...exec, resumed: { status: 'done', message: 'Ran its initialise hook, 1 line:\ninfo/extract', attachments: [] } }), 'The service is initialised: its state is initialised.', 'resumed: what was done, the state now, said')
  t.alike([now(), writes.length, writes[0].startsWith(`${SERVICE_STATE}/`), writes[0] > LAID], ['initialised', 1, true, true], 'one write: a record appended to the state\'s topic, after its latest')
  t.alike((await latest(exec, SERVICE_STATE)).headers, { valueType: 'haiccing/base-package-service/service-state' }, 'its value\'s type named')
})

test('start, stop, shutdown: no hook file of its own, the state moved at once', async (t) => {
  const { exec, waited, now } = execution('initialised')
  t.is(await act('start', exec), 'The service is started: its state is started.')
  t.is(await act('stop', exec), 'The service is stopped: its state is initialised.', 'stopped: back to initialised')
  t.is(await act('shutdown', exec), 'The service is shut down: its state is booted.', 'shut down: back to booted')
  t.alike([now(), waited.length], ['booted', 0])
})

test('a hook file dropped in by a package that defines the mrepo: each transition its own; a line failed, the state not moved', async (t) => {
  const dropped = { 'start/1': ['x/first'], 'start/2': ['protocol/activate', '.', 'boot'], 'shutdown/1': ['x/last'] }
  const { exec, waited, now, writes } = execution('initialised', dropped)
  t.is(await act('start', exec), null, 'start: waits for its own lines')
  t.is(await act('stop', { ...exec }), 'The service was initialised already: nothing moved.', 'stop: no file of its own, at once; on an initialised service a repeat, the state as it is')
  await t.exception(act('shutdown', { ...exec, resumed: { status: 'failed', message: 'line 1: x/last: refused', attachments: [] } }), /hook shutdown: line 1: x\/last: refused/, 'a line that failed: the transition fails, saying which')
  t.alike([now(), waited.length], ['initialised', 1], 'the state not moved by the failure')
  t.ok(writes.every(w => w.startsWith(`${SERVICE_STATE}/`)), 'only the state\'s topic written')
})

test('every action the config names was run here', (t) => {
  t.alike([...ran].sort(), Object.keys(mounted.protocols.service.actions).sort(), 'none left out: an action added without its test fails this')
  t.alike([...logged].sort(), Object.keys(mounted.protocols.service.actions).sort(), 'and each wrote into the request\'s log as it ran: an action that logs nothing fails this')
})
