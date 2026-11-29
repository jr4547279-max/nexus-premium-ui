const base = 'https://nexus-web-eclipse.jr4547279.workers.dev';

const homepage = await fetch(base, { redirect: 'manual' });
if (!homepage.ok) throw new Error(`Eclipse homepage returned HTTP ${homepage.status}`);
const html = await homepage.text();
if (!html.includes('<html') && !html.includes('<!DOCTYPE')) throw new Error('Eclipse homepage did not return HTML');
console.log(`PASS Eclipse homepage responds HTTP ${homepage.status}`);

const health = await fetch(`${base}/v1/health`);
if (!health.ok) throw new Error(`Eclipse API health returned HTTP ${health.status}`);
const healthJson = await health.json();
if (healthJson.service !== 'nexus-api' || healthJson.mode !== 'production') throw new Error('Eclipse API health identity/mode did not match expected production-safe settings');
console.log('PASS Eclipse service binding reaches the production-mode API');

const liveLocation = await fetch(`${base}/v1/live-events/transitions`, { method: 'POST' });
const liveBody = await liveLocation.json();
if (liveLocation.status !== 404 || liveBody?.error?.code !== 'feature_disabled') throw new Error('Experimental live-event API was not blocked');
console.log('PASS experimental live-event API remains disabled');
