import assert from 'node:assert/strict'
import test from 'node:test'
import { isGbPlaceName, requestGbPlaceSuggestions } from './gb-place-search.ts'

test('GB fallback does not send postcodes, numeric addresses, or GPS coordinates', async () => {
  for (const query of ['BN21 3AA', '12 High Street', 'Home, Eastbourne', 'AB']) {
    assert.equal(isGbPlaceName(query), false)
    assert.deepEqual(await requestGbPlaceSuggestions(query, () => assert.fail('unexpected request')), [])
  }
  assert.equal(isGbPlaceName('Llanfair Pwllgwyngyll'), true)
})

test('GB fallback ranks and labels matching towns without guessing between duplicates', async () => {
  const result = await requestGbPlaceSuggestions('Eastbourne', async (input, init) => {
    const url = new URL(input)
    assert.equal(url.origin, 'https://api.postcodes.io')
    assert.deepEqual([...url.searchParams.keys()], ['q', 'limit'])
    assert.equal(init.credentials, 'omit')
    return Response.json({result:[
      {code:'suburb',name_1:'Eastbourne',local_type:'Suburban Area',county_unitary:'Darlington',country:'England',latitude:54.5,longitude:-1.53},
      {code:'town',name_1:'Eastbourne',local_type:'Town',county_unitary:'East Sussex',country:'England',latitude:50.77,longitude:0.28},
      {code:'invalid',name_1:'Eastbourne',latitude:100,longitude:12.3},
    ]})
  })
  assert.deepEqual(result.map(x=>[x.placeId,x.address]),[['os:town','Eastbourne, East Sussex, England'],['os:suburb','Eastbourne, Darlington, England']])
})
