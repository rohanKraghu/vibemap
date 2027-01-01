// Push overlapping circles apart while keeping each as close to its anchor as it can.
// nodes: [{ ax, ay, r }], anchor and radius in pixels. Returns [{ x, y }] centres in the same order.
export function spread(nodes, rounds = 120) {
  const at = nodes.map(n => ({ x: n.ax, y: n.ay }));
  for (let k = 0; k < rounds; k++) {
    // drift home only in the early rounds, so the last ones purely separate
    if (k < rounds / 2) at.forEach((c, i) => { c.x += (nodes[i].ax - c.x) * 0.04; c.y += (nodes[i].ay - c.y) * 0.04; });
    for (let a = 0; a < at.length; a++) for (let b = a + 1; b < at.length; b++) {
      let dx = at[b].x - at[a].x, dy = at[b].y - at[a].y, d = Math.hypot(dx, dy);
      const gap = nodes[a].r + nodes[b].r - d;
      if (gap <= 0) continue;
      if (d < 0.01) { dx = Math.cos(a * 2.4 + b); dy = Math.sin(a * 2.4 + b); d = 1; } // same spot: a fixed direction per pair
      const push = gap / 2 / d;
      at[a].x -= dx * push; at[a].y -= dy * push; at[b].x += dx * push; at[b].y += dy * push;
    }
  }
  return at;
}

// Order places into one walk: start at `from` if given (else the first place), then always go to the nearest one left.
// Returns at most 11 stops, the most a Google Maps directions link takes (start, end and 9 in between).
export function walk(places, from) {
  const left = [...places], stops = from ? [from] : left.splice(0, 1);
  while (left.length && stops.length < 11) {
    const at = stops.at(-1), next = left.reduce((a, b) => Math.hypot(a.lat - at.lat, a.lng - at.lng) < Math.hypot(b.lat - at.lat, b.lng - at.lng) ? a : b);
    stops.push(left.splice(left.indexOf(next), 1)[0]);
  }
  return stops;
}

// A Google Maps walking-directions link through the stops, in order.
export function walkLink(stops) {
  const at = p => p.lat + ',' + p.lng;
  return 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, travelmode: 'walking', origin: at(stops[0]), destination: at(stops.at(-1)),
    ...(stops.length > 2 && { waypoints: stops.slice(1, -1).map(at).join('|') }) });
}
