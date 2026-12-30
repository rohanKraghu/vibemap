# Vibemap

A Google Maps style map of startup, VC, fellowship, university, community and big tech offices in
Boston/Cambridge, New York and San Francisco, including announced sites that are not open yet.

- Toggle layers with the chips at the top. "Upcoming" shows announced sites as dashed markers with their opening year.
- Tap the map (or use the locate button) to drop a pin and list everything within a 5 to 30 minute walk. Drag the pin to move it.
- Search filters by name, address or note across all three cities.

## Run it

It is a static page with no build step:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. To publish, enable GitHub Pages for the branch in the repo settings.

## Add or fix a place

Everything on the map comes from `places.json`. One entry:

```json
{
  "name": "Example Labs",
  "cat": "startup",
  "city": "boston",
  "address": "1 Main St, Cambridge, MA 02142",
  "lat": 42.36222,
  "lng": -71.08002,
  "url": "https://example.com",
  "source": "https://example.com/contact",
  "note": "HQ",
  "opens": 2027
}
```

- `cat`: `startup`, `vc`, `fellowship`, `university`, `community`, `bigtech` or `venue`
- `city`: `boston`, `nyc` or `sf`
- `source`: a public page that confirms the address or the announcement
- `opens`: only for sites that are not open yet; remove it once they open

Visitors can use the "Suggest a place" button, which opens a prefilled GitHub issue (with coordinates if they dropped a pin).

After editing, check the data:

```bash
node test.mjs
```

Map data © OpenStreetMap contributors, tiles by OpenFreeMap, rendering by MapLibre GL JS.
