/**
 * Explicit gates for capabilities that are present only as experiments.
 * They remain off unless a build opts in with the exact value `true` or `1`.
 */
export function isExperimentalFeatureEnabled(value: string | undefined): boolean {
  return value === 'true' || value === '1'
}

export const EXPERIMENTAL_FEATURES = Object.freeze({
  liveLocation: isExperimentalFeatureEnabled(
    process.env.NEXT_PUBLIC_NEXUS_LIVE_LOCATION,
  ),
  nexusEarth: isExperimentalFeatureEnabled(
    process.env.NEXT_PUBLIC_NEXUS_EARTH,
  ),
})
