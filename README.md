# Vibemap

A Google Maps style map of startup, VC, fellowship, university, community and big tech offices in
Boston/Cambridge, New York, San Francisco, Silicon Valley, Seattle, Los Angeles, Austin, London, Paris and
Bangalore, including
announced sites that are not open yet.

- Toggle layers with the chips at the top. "Upcoming" shows announced sites as dashed markers with their opening year.
- Tap the map (or use the locate button) to drop a pin and list everything within a 5 to 30 minute walk. Drag the pin to move it.
- Search filters by name, address or note across every city. Press Enter to open the top match, or to look the text up as a street address and drop a pin there.
- Open a place to star it or mark it visited (kept in your browser). "Starred only" shows just your stars.
- Each place card has a private note box (also kept in your browser). With two or more starred places in the list, "Walk my stars" opens them as one walking route in Google Maps.
- A link without a position opens on the region nearest the visitor's time zone. An "Unconfirmed" tag marks places whose address or move-in could not be confirmed from a primary source.
- "Heatmap" shows where the active layers cluster, "Size by valuation" scales company logos, "Dark map" switches the basemap.
- The address bar always holds a link to the current view (position, layers, search, dropped pin); "Copy link" copies it.
  A pin set from your device's location is never put in the link.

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
  "opens": 2027,
  "valuation": 12.5,
  "program": "Accelerator, $500k, applications close 1 March",
  "jobs": "https://example.com/careers",
  "events": "https://lu.ma/example"
}
```

- `cat`: `startup`, `vc`, `fellowship`, `university`, `community`, `bigtech` or `venue`
- `city`: `boston`, `nyc`, `sf`, `sv`, `seattle`, `la`, `austin`, `london`, `paris` or `bangalore`
- `source`: a public page that confirms the address or the announcement
- `opens`: only for sites that are not open yet; remove it once they open
- `id`: only when you rename a place. Set it to the old name (and never change it again) so visitors' stars and notes stay attached
- `unconfirmed`: `true` when the address or move-in rests on a directory or an unconfirmed report; remove it once confirmed
- `valuation` (billions of USD, private companies) or `marketCap` (billions of USD, public companies), `program` (for fellowships), `jobs` and `events` (links) are optional

Visitors can use the "Suggest a place" button, which opens a prefilled GitHub issue (with coordinates if they dropped a pin).

After editing, check the data and fetch logos for any new websites into `logos/`:

```bash
node test.mjs
```

```bash
node logos.mjs
```

A place without a logo file shows its initial. To use a better logo, save a square PNG as `logos/<website host>.png`.

Map data © OpenStreetMap contributors, tiles by OpenFreeMap, rendering by MapLibre GL JS.
