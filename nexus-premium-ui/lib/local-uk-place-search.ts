import towns from './data/uk-town-centres.json' with { type: 'json' }
import type { PhotonSuggestion } from './photon-search'

export const UK_TOWN_ATTRIBUTION = 'Town centres: GeoNames (CC BY 4.0)'

const key = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-GB')
const names = new Map<string, PhotonSuggestion[]>()
for (const [name, latitude, longitude, country] of towns as [string, number, number, string][]) {
  const nameKey = key(name)
  const matches = names.get(nameKey) ?? []
  if (matches.some(match => match.latitude === latitude && match.longitude === longitude)) continue
  matches.push({
    placeId: `geonames-town:${latitude},${longitude}`,
    mainText: name,
    secondaryText: `${country} · town centre · GeoNames`,
    latitude,
    longitude,
    address: `${name}, ${country}, UK`,
  })
  names.set(nameKey, matches)
}

export function findLocalUkTowns(query: string): PhotonSuggestion[] {
  const [name, region, ...extra] = query.split(',').map(key)
  if (!name || name.length < 3 || name.length > 64 || extra.length || /\d/u.test(name)) return []
  const result = names.get(name) ?? []
  return result.filter(place => !region || ['uk', 'united kingdom'].includes(region) || place.secondaryText.toLowerCase().startsWith(region + ' ·')).slice(0, 6)
}
