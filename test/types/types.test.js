// The package's core type, as it declares it (types/service-state.avsc),
// checked with the engine: a valid schema, named by its package,
// documented throughout; its own record, the service state's first as its
// structure lays it, and what moveTo writes, each compatible with it: the
// value, and the whole record against service-state/record, composed from
// the runtime package's record (its list carries it: read from its bundle
// in the sources). No mrepo is built: what the module writes, by code made
// for it, checked against the type at build time, by compatibility
// (base-docs-avro, "Build time and runtime apart"). The record checked
// whole skipped without the sources.
import test from '../../modules/node_modules/brittle/index.js'
import process from '../../modules/node_modules/bare-process/index.js'
import { readFileSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname, resolve } from '../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { typeOf, valid, compatible, uriOf, partsOf } from '../../modules/pear-full-square/mycelium-avro/index.js'
import { SERVICE_STATE } from '../../modules/pear-full-square/mrepo-base-request/index.js'
import { pathOf, latest } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import * as mounted from '../../protocol.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const json = (...p) => JSON.parse(readFileSync(join(pkg, ...p), 'utf8'))
const STATE = json('types', 'service-state.avsc')
const named = {}
const type = typeOf(STATE, named)
const FIRST = json('mrepo', 'runtime', 'service-state', 'first.json')
// The runtime package's types, from its bundle in the sources: the record
// and the json its headers are a map of.
const SOURCES = resolve(process.env.SOURCES || join(pkg, '..', '..', 'sources'))
const RUNTIME = join(SOURCES, 'haiccing', 'base-package-runtime.bundle')
const have = existsSync(RUNTIME)
const composed = () => {
  const b = Bundle.from(readFileSync(RUNTIME))
  const of = name => JSON.parse(b.read(`/types/${name}.avsc`).toString())
  const all = { ...named }
  typeOf(of('json'), all)
  const RECORD = of('record')
  return typeOf({ ...RECORD, name: `${STATE.name}.${partsOf(RECORD.name).type}`, fields: [...RECORD.fields, { name: 'value', type: ['null', STATE.name], default: null, doc: 'its value; none: a tombstone' }] }, all)
}
// An execution as moveTo sees it: the runtime layer's files by URI, the
// first record laid (stamped: its offset given).
function execution () {
  const files = { [pathOf(SERVICE_STATE, 1795312345678)]: Buffer.from(JSON.stringify({ ...FIRST, offset: 1795312345678 })) }
  return {
    files,
    read: async uri => { if (!(uri in files)) throw new Error(`nothing at ${uri}`); return files[uri] },
    find: async function (p) { try { return await this.read(p) } catch { return null } },
    log: function (level, event, line) { (this.entries ??= []).push({ level, event, line }) },
    select: async pattern => Object.keys(files).filter(p => p.startsWith(pattern.slice(0, -1))).map(p => [p, {}]),
    // a URI read logically, as exec.xpath answers (its XPathRequest): a
    // topic's records from the latest back, each its contents on content()
    xpath: async uri => {
      const topic = `/${uri.slice(0, -2)}`
      const names = Object.keys(files).filter(p => p.startsWith(`${topic}/`)).sort().reverse()
      return { metadata: () => ({ logical: { mode: 'logical' } }), take: async n => names.slice(0, n).map(p => ({ at: p, kind: 'file', content: async () => JSON.parse(files[p].toString()) })) }
    },
    put: (uri, bytes) => { files[uri] = Buffer.from(bytes) },
    runtime: { dir: '/x', uri: 'local/x' },
    resumed: null,
    wait: () => null
  }
}

test('its type: a valid schema, named by the package, its name its URI, documented throughout', (t) => {
  t.is(type.name, 'haiccing.basePackageService.serviceState', 'named by its organisation, its package, its name')
  t.is(uriOf(STATE.name), 'haiccing/base-package-service/service-state', 'its name its URI')
  t.ok(Boolean(STATE.doc) && STATE.fields.every(f => Boolean(f.doc)), 'a doc on it and on every field')
  t.alike(STATE.fields.map(f => f.name), ['state'], 'the state alone')
})

test('its own record, the service state\'s first as its structure lays it, and what moveTo writes: each of its type, named in the record\'s headers', async (t) => {
  t.alike([FIRST.topic, FIRST.offset, FIRST.headers.valueType], ['/runtime/service-state', null, uriOf(STATE.name)], 'the first: its topic, no offset (given as it is laid), its value\'s type this one by URI')
  t.alike(compatible(type, FIRST.value), { valid: true }, 'its value: compatible with service-state')
  t.alike(valid(type, FIRST.value), { valid: true }, 'and valid, strictly')
  const exec = execution()
  t.is(await mounted.actions.service.initialise(exec, { uri: ['.'] }), 'The service is initialised: its state is initialised.', 'a move, the service package\'s own action (no hook here)')
  const moved = await latest(exec, SERVICE_STATE)
  t.alike([moved.value, moved.headers.valueType, moved.topic, moved.offset > 1795312345678], [{ state: 'initialised' }, uriOf(STATE.name), '/runtime/service-state', true], 'what moveTo writes: a record after the first, its value\'s type named')
  t.alike(compatible(type, moved.value), { valid: true }, 'its value: compatible with service-state')
})

test('the records whole, against service-state/record: the runtime package\'s record carrying this type', { skip: !have }, async (t) => {
  const record = composed()
  t.is(record.name, 'haiccing.basePackageService.serviceState.record', 'composed by the rule: haiccing/base-package-service/service-state/record')
  t.alike(compatible(record, FIRST), { valid: true }, 'the first as it is laid: compatible')
  const exec = execution()
  await mounted.actions.service.initialise(exec, { uri: ['.'] })
  t.alike(compatible(record, await latest(exec, SERVICE_STATE)), { valid: true }, 'what moveTo writes: compatible')
})
