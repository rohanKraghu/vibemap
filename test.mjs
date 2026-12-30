// Data check for places.json. Run: node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CATS = ['startup', 'vc', 'fellowship', 'university', 'community', 'bigtech', 'venue'];
const BOX = { // city: [minLat, maxLat, minLng, maxLng]
  boston: [42.28, 42.45, -71.25, -70.98],
  nyc: [40.55, 40.92, -74.1, -73.7],
  sf: [37.7, 37.84, -122.53, -122.35],
};
const places = JSON.parse(readFileSync(new URL('places.json', import.meta.url)));
const https = u => typeof u === 'string' && u.startsWith('https://');
const seen = new Set();

assert(Array.isArray(places) && places.length, 'places.json must be a non-empty array');
for (const p of places) {
  const at = `"${p.name}"`;
  assert(p.name && p.address, `${at}: name and address are required`);
  assert(CATS.includes(p.cat), `${at}: unknown cat "${p.cat}"`);
  assert(BOX[p.city], `${at}: unknown city "${p.city}"`);
  const [a, b, c, d] = BOX[p.city];
  assert(p.lat >= a && p.lat <= b && p.lng >= c && p.lng <= d, `${at}: ${p.lat}, ${p.lng} is outside ${p.city}`);
  assert(https(p.source), `${at}: source must be an https URL`);
  assert(p.url == null || https(p.url), `${at}: url must be an https URL`);
  assert(p.opens == null || (Number.isInteger(p.opens) && p.opens > 2020 && p.opens < 2100), `${at}: opens must be a year`);
  const key = p.name + '|' + p.address;
  assert(!seen.has(key), `${at}: duplicate entry`);
  seen.add(key);
}
console.log(`ok: ${places.length} places`);
