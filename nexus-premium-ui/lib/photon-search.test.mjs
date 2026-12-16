import test from 'node:test'
import assert from 'node:assert/strict'
import { mayRetryPhotonInBrowser, PhotonSearchError, requestPhotonSuggestions, requestPhotonBrowserFallback } from './photon-search.ts'

const eastbourne = {
  geometry: { coordinates: [0.2781546, 50.7664372] },
  properties: { name: 'Eastbourne', county: 'East Sussex', country: 'United Kingdom', osm_type: 'R', osm_id: 131194 },
}

test('Photon normalizes Eastbourne into a selectable place with exact coordinates', async () => {
  const suggestions = await requestPhotonSuggestions(' Eastbourne ', {
    bias: { lat: 50.77, lng: 0.28 },
    fetcher: async (input, init) => {
      const url = new URL(input)
      assert.equal(url.origin, 'https://photon.komoot.io')
      assert.equal(url.searchParams.get('q'), 'Eastbourne')
      assert.equal(url.searchParams.get('lat'), '50.77')
      assert.equal(url.searchParams.get('lon'), '0.28')
      assert.equal(init.credentials, 'omit')
      return Response.json({ features: [eastbourne, { geometry: { coordinates: [2, 95] }, properties: { name: 'Invalid' } }, null] })
    },
  })
  assert.deepEqual(suggestions, [{ placeId: 'osm:R:131194', mainText: 'Eastbourne',
    secondaryText: 'East Sussex, United Kingdom', latitude: 50.7664372,
    longitude: 0.2781546, address: 'Eastbourne, East Sussex, United Kingdom' }])
})

test('the browser fallback never sends device coordinates or credentials', async () => {
  const result = await requestPhotonBrowserFallback('Eastbourne', async (input, init) => {
    const params = new URL(input).searchParams
    assert.equal(params.get('q'), 'Eastbourne')
    assert.equal(params.has('lat'), false)
    assert.equal(params.has('lon'), false)
    assert.equal(init.credentials, 'omit')
    assert.ok(init.signal)
    return Response.json({ features: [] })
  })
  assert.deepEqual(result, [])
})

test('an upstream access denial and rate limit are not eligible for a browser retry', async () => {
  for (const status of [400, 401, 403, 429]) assert.equal(mayRetryPhotonInBrowser(new PhotonSearchError(status)), false)
  assert.equal(mayRetryPhotonInBrowser(new PhotonSearchError(503)), true)
  assert.equal(mayRetryPhotonInBrowser(new DOMException('Timed out', 'TimeoutError')), true)
  await assert.rejects(requestPhotonSuggestions('Eastbourne', {
    fetcher: async () => new Response(null, { status: 429 }),
  }), (error) => error instanceof PhotonSearchError && error.upstreamStatus === 429)
})

test('malformed upstream data is an error, not a successful empty result', async () => {
  await assert.rejects(requestPhotonSuggestions('Eastbourne', {
    fetcher: async () => Response.json({}),
  }), /invalid location data/)
})
