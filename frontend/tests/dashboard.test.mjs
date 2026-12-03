import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { mkdir, writeFile, unlink } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { build } from 'vite'
import React, { act } from 'react'
import {createRoot} from 'react-dom/client'
import {JSDOM} from 'jsdom'
import axios from 'axios'
import { getSnapshotData, snapshot } from '../src/data/snapshot.js'
import { CACHE_KEY, readCache, writeCache, validators } from '../src/data/api-cache.js'

// Compile the real hook with Vite so JSON imports and import.meta.env match the app.
const bundle = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, minify: false,
    lib: { entry: 'src/hooks/useDashboardData.js', formats: ['es'] },
    rollupOptions: { external: ['react', 'axios'] },
  },
})
const cacheDir = new URL('../node_modules/.cache/', import.meta.url)
await mkdir(cacheDir, { recursive: true })
const moduleUrl = new URL(`dashboard-hook-${randomUUID()}.mjs`, cacheDir)
await writeFile(moduleUrl, (Array.isArray(bundle) ? bundle[0] : bundle).output.find(item => item.type === 'chunk').code)
const { default: useDashboardData } = await import(moduleUrl.href)
after(() => unlink(moduleUrl))

const dom=new JSDOM('<!doctype html><html><body><div id="test-root"></div></body></html>',{url:'http://localhost/'})
globalThis.window=dom.window
globalThis.document=dom.window.document
globalThis.IS_REACT_ACT_ENVIRONMENT=true
after(()=>{dom.window.close();delete globalThis.window;delete globalThis.document;delete globalThis.IS_REACT_ACT_ENVIRONMENT})
let stored, requests, result, renderer
const defaults = { year: 2025, state: 'all', category: 'all' }
const originalAdapter = axios.defaults.adapter
beforeEach(() => {
  stored = new Map()
  globalThis.localStorage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  }
  requests = []
  axios.defaults.adapter = config => new Promise((resolve, reject) => requests.push({
    config, reject, resolve: data => resolve({ data, status: 200, statusText: 'OK', headers: {}, config }),
  }))
})
after(() => { axios.defaults.adapter = originalAdapter; delete globalThis.localStorage })

function Harness({ filters = defaults, nav = 'experimental' }) {
  result = useDashboardData(filters, nav)
  return React.createElement('span', null, result.dash.totalCrimes)
}
async function mount(props = {}) {
  renderer=createRoot(document.getElementById('test-root'))
  await act(async()=>renderer.render(React.createElement(Harness,props)))
}
async function unmount() { await act(async()=>renderer.unmount()) }
const requestFor = name => requests.find(request => request.config.url.endsWith(`/api/analytics/${name}`))

test('snapshot supports every covered year and filtered analytics with API-compatible shapes', async () => {
  for (const year of [...new Set(snapshot.rows.map(row => row[1]))]) {
    const data = getSnapshotData({ ...defaults, year })
    for (const name of Object.keys(validators)) assert.ok(validators[name](data[name]), name)
    assert.equal(data.dashboard.totalCrimes, data.crimes.reduce((sum, row) => sum + row.count, 0))
    assert.equal(data.dashboard.totalCrimes, data.comparison.reduce((sum, row) => sum + row.total, 0))
    assert.equal(data.dashboard.totalCrimes, data.trends.filter(row => row._id.year === year).reduce((sum, row) => sum + row.total, 0))
  }
  const data = getSnapshotData({ year: 2025, state: snapshot.states[0], category: snapshot.categories[0] })
  assert.ok(data.crimes.length)
  assert.ok(data.crimes.every(row => row.state === snapshot.states[0] && row.category === snapshot.categories[0]))
  assert.equal(data.dashboard.totalCrimes,data.crimes.reduce((sum,r)=>sum+r.count,0))
  assert.ok(data.comparison.every(row=>row._id===snapshot.states[0]))
  assert.ok(data.comparison.every(row=>row.avgRate===null))
  assert.ok(data.trends.every(row => row._id.category === snapshot.categories[0]))
  assert.ok(getSnapshotData({ ...defaults, year: 1900 }).crimes.length === 0)
})

test('first render shows snapshot immediately while requests are pending; records are deferred', async () => {
  await mount()
  assert.ok(result.dash.totalCrimes > 0)
  assert.ok(result.comparison.length)
  assert.equal(result.refreshing, true)
  assert.equal(requests.length, 3)
  assert.ok(requests.every(request => request.config.timeout === 65000))
  assert.deepEqual(result.records, [])
  await unmount()
})

test('successful sections update independently and are reused on returning visits', async () => {
  await mount()
  const live = { totalCrimes: 123456, topState: 'Delhi', topCategory: 'Theft' }
  await act(async () => requestFor('dashboard').resolve(live))
  assert.equal(result.dash.totalCrimes, live.totalCrimes)
  assert.equal(result.refreshing, true) // comparison is still pending
  await act(async () => result.retry())
  assert.equal(result.dash.totalCrimes, live.totalCrimes)
  await unmount()
  await mount()
  assert.equal(result.dash.totalCrimes, live.totalCrimes)
  assert.ok(result.comparison.length)
  await unmount()
})

test('failed refresh keeps saved analytics and retry starts new requests', async () => {
  await mount()
  const saved = result.dash.totalCrimes
  await act(async () => { for (const request of requests) request.reject(new Error('timeout')) })
  assert.equal(result.dash.totalCrimes, saved)
  assert.equal(result.failed, true)
  assert.equal(result.refreshing, false)
  await act(async () => result.retry())
  assert.equal(requests.length, 6)
  assert.equal(result.refreshing, true)
  await unmount()
})

test('changing filters aborts old requests and ignores late responses', async () => {
  await mount()
  const oldRequest = requestFor('dashboard')
  const filters = { ...defaults, year: 2024, state: snapshot.states[0] }
  await act(async () => renderer.render(React.createElement(Harness, { filters })))
  assert.equal(oldRequest.config.signal.aborted, true)
  assert.equal(result.dash.totalCrimes, getSnapshotData(filters).dashboard.totalCrimes)
  await act(async () => oldRequest.resolve({ totalCrimes: 987654321, topState: 'Delhi', topCategory: 'Theft' }))
  assert.equal(result.dash.totalCrimes, getSnapshotData(filters).dashboard.totalCrimes)
  await unmount()
})

test('Records fetches detail on demand and never labels snapshot rows as raw records', async () => {
  await mount({ nav: 'records' })
  const request = requests.find(request => request.config.url.endsWith('/api/crimes'))
  assert.ok(request)
  assert.deepEqual(result.records, [])
  const records = [{ state: 'Delhi', year: 2025, category: 'Theft', count: 20, crimeRate: 2, population: 1000000, _id: 'real-record' }]
  await act(async () => request.resolve({ data: records, count:records.length,total:records.length,page:1,limit:500,hasMore:false }))
  assert.deepEqual(result.records, records)
  await unmount()
})

test('malformed API data cannot replace valid fallback', async () => {
  await mount()
  const saved = result.dash.totalCrimes
  await act(async () => requestFor('dashboard').resolve('<html>Server waking up</html>'))
  assert.equal(result.dash.totalCrimes, saved)
  assert.equal(result.failed, true)
  await unmount()
})

test('corrupt, outdated, and unavailable browser storage do not block fallback', async () => {
  stored.set(CACHE_KEY, 'invalid json')
  assert.equal(readCache('x', validators.dashboard), null)
  const entry = { data: { totalCrimes: 5, topCategory: 'Theft', topState: 'Delhi' }, fetchedAt: '2020-01-01T00:00:00.000Z' }
  writeCache('x', entry)
  assert.equal(readCache('x', validators.dashboard, snapshot.capturedAt), null)
  localStorage.getItem = () => { throw new Error('Storage blocked') }
  localStorage.setItem = () => { throw new Error('Storage blocked') }
  await mount()
  assert.ok(result.dash.totalCrimes > 0)
  await unmount()
  assert.doesNotThrow(() => writeCache('x', entry))
})

test('browser response cache is bounded', async () => {
  for (let i = 0; i < 60; i++) writeCache(`key-${i}`, { data: [], fetchedAt: new Date(Date.now() + i).toISOString() })
  const cache = JSON.parse(stored.get(CACHE_KEY))
  assert.equal(Object.keys(cache).length, 40)
  assert.ok(cache['key-59'])
  assert.equal(cache['key-0'], undefined)
})

test('official homepage does not request experimental analytics',async()=>{
  await mount({nav:'home'})
  assert.equal(requests.length,0)
  assert.equal(result.refreshing,false)
  assert.equal(result.live,false)
  await unmount()
})

test('static reference views never query the legacy database',async()=>{
 for(const nav of ['official-map','cyber','research','correlation','news']){
  await mount({nav});assert.equal(requests.length,0,nav);assert.equal(result.live,false);assert.equal(result.refreshing,false);await unmount()
 }
})
