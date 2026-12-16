export type PhotonBias = { lat: number; lng: number }
export type PhotonSuggestion = {
  placeId: string; mainText: string; secondaryText: string
  latitude: number; longitude: number; address: string
}

export class PhotonSearchError extends Error {
  readonly upstreamStatus: number

  constructor(upstreamStatus: number) {
    super(`Photon returned HTTP ${upstreamStatus}.`)
    this.upstreamStatus = upstreamStatus
  }
}

export function mayRetryPhotonInBrowser(error: unknown): boolean {
  // Respect explicit provider denials or rate limits; fallback only on transient failure.
  return !(error instanceof PhotonSearchError) || [500, 502, 503, 504].includes(error.upstreamStatus)
}

export async function requestPhotonSuggestions(
  query: string, opts: { bias?: PhotonBias; signal?: AbortSignal; fetcher?: typeof fetch } = {},
): Promise<PhotonSuggestion[]> {
  const params = new URLSearchParams({ q: query.trim(), limit: '6', lang: 'en' })
  if (opts.bias) { params.set('lat', String(opts.bias.lat)); params.set('lon', String(opts.bias.lng)) }
  const response = await (opts.fetcher ?? fetch)(`https://photon.komoot.io/api/?${params}`, {
    headers: { Accept: 'application/json' },
    signal: opts.signal,
    credentials: 'omit',
  })
  if (!response.ok) throw new PhotonSearchError(response.status)
  const data = await response.json() as { features?: Array<{ geometry?: { coordinates?: unknown }; properties?: Record<string, unknown> }> } | null
  if (!data || !Array.isArray(data.features)) throw new Error('Photon returned invalid location data.')
  return data.features.flatMap((feature) => {
    if (!Array.isArray(feature?.geometry?.coordinates)) return []
    const [longitude, latitude] = feature.geometry.coordinates
    if (typeof latitude !== 'number' || typeof longitude !== 'number'
      || !Number.isFinite(latitude) || !Number.isFinite(longitude)
      || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return []
    const properties = feature.properties ?? {}
    const name = [properties.name, properties.street, properties.city, properties.country].find(
      (part): part is string => typeof part === 'string' && part.trim().length > 0,
    )
    if (!name) return []
    const mainText = name.trim()
    const secondaryText = [...new Set([properties.city, properties.county, properties.state, properties.country]
      .filter((part): part is string => typeof part === 'string')
      .map((part) => part.trim())
      .filter((part) => part && part !== mainText))].join(', ')
    const id = `${properties.osm_type ?? 'feature'}:${properties.osm_id ?? `${latitude},${longitude}`}`
    return [{ placeId: `osm:${id}`, mainText, secondaryText, latitude, longitude, address: [mainText, secondaryText].filter(Boolean).join(', ') }]
  }).slice(0, 6)
}

export function requestPhotonBrowserFallback(query: string, fetcher?: typeof fetch) {
  // Only the text the user typed is shared directly, never a device location bias.
  return requestPhotonSuggestions(query, { signal: AbortSignal.timeout(6000), fetcher })
}
