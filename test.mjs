// Data check for places.json. Run: node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CATS = ['startup', 'vc', 'fellowship', 'university', 'community', 'bigtech', 'venue'];
const BOX = { // city: [minLat, maxLat, minLng, maxLng]
  boston: [42.28, 42.45, -71.25, -70.98],
  nyc: [40.55, 40.92, -74.1, -73.7],
  sf: [37.7, 37.84, -122.53, -122.35],
  sv: [37.15, 37.62, -122.4, -121.7],
  seattle: [47.4, 47.85, -122.5, -122.0],
  la: [33.6, 34.3, -118.75, -117.7],
  london: [51.38, 51.65, -0.35, 0.1],
  austin: [30.1, 30.6, -98.0, -97.5],
  paris: [48.68, 48.95, 2.1, 2.5],
  bangalore: [12.8, 13.15, 77.45, 77.8],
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
  for (const k of ['url', 'jobs', 'events']) assert(p[k] == null || https(p[k]), `${at}: ${k} must be an https URL`);
  for (const k of ['valuation', 'marketCap']) assert(p[k] == null || p[k] > 0, `${at}: ${k} must be a positive number of billions of USD`);
  assert(!(p.valuation && p.marketCap), `${at}: give valuation (private) or marketCap (public), not both`);
  assert(p.program == null || typeof p.program === 'string', `${at}: program must be text`);
  assert(p.unconfirmed == null || p.unconfirmed === true, `${at}: unconfirmed must be true or absent`);
  assert(p.id == null || (typeof p.id === 'string' && p.id), `${at}: id must be text (the name the place was first listed under)`);
  assert(p.opens == null || (Number.isInteger(p.opens) && p.opens > 2020 && p.opens < 2100), `${at}: opens must be a year`);
  const key = p.name + '|' + p.address;
  assert(!seen.has(key), `${at}: duplicate entry`);
  seen.add(key);
}
console.log(`ok: ${places.length} places`);

// Bubble spreading: a pile of circles ends up overlap-free, and a lone circle stays on its anchor.
const { spread, walk, walkLink } = await import('./spread.mjs');
const pile = Array.from({ length: 25 }, (_, i) => ({ ax: 300 + (i % 4) * 9, ay: 300 + (i % 3) * 7, r: 15 + (i % 5) * 6 }));
const out = spread([...pile, { ax: 2000, ay: 2000, r: 20 }]);
let worst = 0;
pile.forEach((a, i) => pile.forEach((b, j) => { if (i < j) worst = Math.max(worst, a.r + b.r - Math.hypot(out[i].x - out[j].x, out[i].y - out[j].y)); }));
assert(worst < 1, `bubbles still overlap by ${worst.toFixed(1)}px`);
assert.deepEqual(out.at(-1), { x: 2000, y: 2000 }, 'a lone bubble must not move');
console.log(`ok: bubbles spread (worst overlap ${Math.max(0, worst).toFixed(2)}px)`);

// Walking route: every star is visited, nearest first, from the pin when there is one, and never more than 11 stops.
const A = { lat: 0, lng: 1 }, B = { lat: 0, lng: 3 }, C = { lat: 0, lng: 2 }, pin = { lat: 0, lng: 0 };
assert.deepEqual(walk([B, A], pin), [pin, A, B], 'a pin and two stars must give three stops, both stars included');
assert.deepEqual(walk([A, B, C]), [A, C, B], 'without a pin the walk starts at the first star and goes to the nearest next');
assert.equal(walk(Array.from({ length: 15 }, (_, i) => ({ lat: 0, lng: i }))).length, 11, 'a route is capped at 11 stops');
const via = stops => new URL(walkLink(stops)).searchParams.get('waypoints');
assert.equal(via(walk([B, A], pin)), '0,1', 'with a pin and two stars the first star must be a stop on the way');
assert.equal(via([A, B]), null, 'two stops need no stop in between');
console.log('ok: walking route');
