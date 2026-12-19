import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

const nextShim = 'data:text/javascript,' + encodeURIComponent('export const NextResponse = Response')
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/server') return { url: nextShim, shortCircuit: true }
    if (specifier.startsWith('@/lib/')) return {
      url: new URL('./' + specifier.slice(6) + '.ts', import.meta.url).href, shortCircuit: true,
    }
    return nextResolve(specifier, context)
  },
})
process.env.NEXUS_GEOCODER_PROVIDER = 'photon'
const { GET } = await import('../app/nx/places/autocomplete/route.ts')
hooks.deregister()

const response = (data, status = 200) => Response.json(data, { status })
const town = { code: 'demo', name_1: 'Eastbourne', longitude: 0.282, latitude: 50.768, county_unitary: 'East Sussex', country: 'England', local_type: 'Town' }
async function lookup(query, photon, postcodes) {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (address) => {
    const url = new URL(address)
    calls.push(url)
    return url.hostname === 'api.postcodes.io' ? postcodes() : photon()
  }
  try {
    const result = await GET(new Request('https://nexus.example/nx/places/autocomplete?q=' + encodeURIComponent(query) + '&lat=50.8&lng=0.2'))
    return { status: result.status, data: await result.json(), calls }
  } finally {
    globalThis.fetch = original
  }
}

test('an empty Photon result tries UK town search without GPS data', async () => {
  const { status, data, calls } = await lookup('Testborough', () => response({ features: [] }), () => response({ result: [town] }))
  assert.equal(status, 200)
  assert.equal(data.provider, 'Postcodes.io')
  assert.equal(data.suggestions[0].mainText, 'Eastbourne')
  assert.equal(calls[1].searchParams.has('lat'), false)
  assert.equal(calls[1].searchParams.has('lng'), false)
})

test('an empty result stays empty when optional UK search fails', async () => {
  const { status, data, calls } = await lookup('Testborough Two', () => response({ features: [] }), () => response({}, 403))
  assert.equal(status, 200)
  assert.deepEqual(data.suggestions, [])
  assert.equal(calls.length, 2)
})

test('an upstream access denial or quota does not trigger another request', async () => {
  for (const [code, name] of [[403, 'Testham'], [429, 'Sampleham']]) {
    const { status, data, calls } = await lookup(name, () => response({}, code), () => response({ result: [town] }))
    assert.equal(status, 502)
    assert.equal(data.canUseClientFallback, false)
    assert.equal(data.canUseGbClientFallback, false)
    assert.equal(calls.length, 1)
  }
})

test('street-number queries do not go to the UK town provider', async () => {
  const { calls } = await lookup('12 Seaside', () => response({ features: [] }), () => response({ result: [town] }))
  assert.equal(calls.length, 1)
})


test('known towns can still be looked up when the upstream refuses service', async () => {
  const { status, data, calls } = await lookup('  EASTBOURNE, UK ', () => response({}, 403), () => response({ result: [] }))
  assert.equal(status, 200)
  assert.equal(data.provider, 'GeoNames')
  assert.equal(data.suggestions[0].mainText, 'Eastbourne')
  assert.match(data.suggestions[0].secondaryText, /town centre/)
  assert.equal(calls.length, 1)
})
