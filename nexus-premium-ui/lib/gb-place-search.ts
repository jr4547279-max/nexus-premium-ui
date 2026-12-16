import type { PhotonSuggestion } from './photon-search'

class GbPlaceSearchHttpError extends Error {
  readonly status: number
  constructor(status: number) { super(`Postcodes.io returned HTTP ${status}.`); this.status = status }
}

export function mayRetryGbPlaceInBrowser(error: unknown): boolean {
  return !(error instanceof GbPlaceSearchHttpError) || [500, 502, 503, 504].includes(error.status)
}

// Ordnance Survey Open Names via Postcodes.io. Send place-name text only:
// never forward a device location, postcode or numeric street address.
export const GB_PLACE_ATTRIBUTION = 'Contains Ordnance Survey data © Crown copyright and database right 2026'

export function isGbPlaceName(query: string): boolean {
  const name = query.trim()
  return name.length >= 3 && name.length <= 64 && /^[\p{L}][\p{L}\p{M} .’'-]*[\p{L}\p{M}]$/u.test(name)
}

export async function requestGbPlaceSuggestions(query: string, fetcher: typeof fetch = fetch): Promise<PhotonSuggestion[]> {
  if (!isGbPlaceName(query)) return []
  const name = query.trim()
  const params = new URLSearchParams({ q: name, limit: '12' })
  const response = await fetcher(`https://api.postcodes.io/places?${params}`, {
    credentials: 'omit',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4000),
  })
  if (!response.ok) throw new GbPlaceSearchHttpError(response.status)
  const payload = await response.json() as { result?: unknown } | null
  if (!Array.isArray(payload?.result)) throw new Error('Great Britain place search returned invalid data.')
  const primary = new Set(['Capital City', 'City', 'Town', 'Village', 'Hamlet'])
  const normalized = payload.result.flatMap((row: Record<string, unknown> | null) => {
    if (!row || typeof row.code !== 'string' || typeof row.name_1 !== 'string'
      || !row.name_1.trim() || typeof row.latitude !== 'number' || typeof row.longitude !== 'number'
      || !Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)
      || Math.abs(row.latitude) > 90 || Math.abs(row.longitude) > 180) return []
    const mainText = row.name_1.trim()
    const secondaryText = [...new Set([row.county_unitary, row.country].filter((v): v is string =>
      typeof v === 'string' && !!v.trim() && v.trim() !== mainText).map(v => v.trim()))].join(', ')
    const suggestion = { placeId: `os:${row.code}`, mainText, secondaryText, latitude: row.latitude,
      longitude: row.longitude, address: [mainText, secondaryText].filter(Boolean).join(', ') }
    const priority = Number(mainText.toLowerCase() === name.toLowerCase()) * 2
      + Number(typeof row.local_type === 'string' && primary.has(row.local_type))
    return [{ suggestion, priority }]
  })
  return normalized.sort((a, b) => b.priority - a.priority).slice(0, 6).map(row => row.suggestion)
}
