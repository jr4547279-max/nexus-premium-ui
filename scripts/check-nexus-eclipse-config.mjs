import { readFile } from 'node:fs/promises';

const frontend = await readFile('nexus-premium-ui/wrangler.jsonc', 'utf8');
const api = await readFile('workers/nexus-api/wrangler.jsonc', 'utf8');
const apiSource = await readFile('workers/nexus-api/src/index.ts', 'utf8');
const frontendBuild = await readFile('nexus-premium-ui/dist/server/wrangler.json', 'utf8');
const targetAccountId = 'df3a08e3d935460d16bd334cc3548b26';

const checks = [
  ['frontend Worker is the isolated Eclipse Worker', /"name"\s*:\s*"nexus-web-eclipse"/.test(frontend)],
  ['frontend targets the selected Cloudflare account', frontend.includes(`"account_id": "${targetAccountId}"`)],
  ['frontend service binding points only to the Eclipse API', /"service"\s*:\s*"nexus-api-eclipse"/.test(frontend) && !/"service"\s*:\s*"nexus-api-dev"/.test(frontend)],
  ['built frontend keeps the Eclipse Worker and API targets', /"name":"nexus-web-eclipse"/.test(frontendBuild) && /"service":"nexus-api-eclipse"/.test(frontendBuild)],
  ['API Worker is the isolated Eclipse Worker', /"name"\s*:\s*"nexus-api-eclipse"/.test(api)],
  ['API target is the isolated EU D1 database', /"database_name"\s*:\s*"nexus-eclipse-dev"/.test(api) && /"database_id"\s*:\s*"c9b8ffce-5ffb-45ac-aec2-15892586f8ef"/.test(api)],
  ['stable database and API are absent from Eclipse configuration', !api.includes('nexus-app-dev') && !api.includes('6883e6dd-b4ed-46cd-bbf2-e4f1612cb235') && !api.includes('nexus-api-dev')],
  ['Eclipse frontend URL is the configured auth origin', api.includes('https://nexus-web-eclipse.jr4547279.workers.dev')],
  ['development auth and uploads remain disabled', /"AUTH_MODE"\s*:\s*"production"/.test(api) && /"ALLOW_DEV_AUTH"\s*:\s*"false"/.test(api) && /"ALLOW_UPLOADS"\s*:\s*"false"/.test(api)],
  ['experimental live-location routes have an explicit disabled-by-default gate', /ENABLE_LIVE_LOCATION\?: string/.test(apiSource) && /ENABLE_LIVE_LOCATION !== "true"/.test(apiSource)],
  ['API Worker is not directly exposed on workers.dev', /"workers_dev"\s*:\s*false/.test(api)],
  ['no uploads bucket is configured', !/"r2_buckets"\s*:/.test(api)],
  ['only Eclipse resources are named in the frontend and API configs', !/numervault|number-yard|nexus-web-dev|nexus-api-dev/i.test(frontend + api)],
];

for (const [label, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
const failures = checks.filter(([, passed]) => !passed);
if (failures.length) process.exitCode = 1;
