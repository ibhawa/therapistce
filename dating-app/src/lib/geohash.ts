// Minimal geohash implementation (base32) used to bucket profiles into
// grid cells so the "nearby profiles" query can filter on an indexed
// text prefix before doing precise Haversine distance filtering.
const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash(lat: number, lng: number, precision = 7): string {
  let latRange: [number, number] = [-90, 90];
  let lngRange: [number, number] = [-180, 180];
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let geohash = '';

  while (geohash.length < precision) {
    if (isEven) {
      const mid = (lngRange[0] + lngRange[1]) / 2;
      if (lng > mid) {
        ch |= 1 << (4 - bit);
        lngRange[0] = mid;
      } else {
        lngRange[1] = mid;
      }
    } else {
      const mid = (latRange[0] + latRange[1]) / 2;
      if (lat > mid) {
        ch |= 1 << (4 - bit);
        latRange[0] = mid;
      } else {
        latRange[1] = mid;
      }
    }

    isEven = !isEven;
    if (bit < 4) {
      bit++;
    } else {
      geohash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }

  return geohash;
}

export function decodeGeohash(geohash: string): { lat: number; lng: number } {
  let latRange: [number, number] = [-90, 90];
  let lngRange: [number, number] = [-180, 180];
  let isEven = true;

  for (const char of geohash) {
    const idx = BASE32.indexOf(char);
    for (let bit = 4; bit >= 0; bit--) {
      const bitValue = (idx >> bit) & 1;
      if (isEven) {
        const mid = (lngRange[0] + lngRange[1]) / 2;
        if (bitValue === 1) lngRange[0] = mid;
        else lngRange[1] = mid;
      } else {
        const mid = (latRange[0] + latRange[1]) / 2;
        if (bitValue === 1) latRange[0] = mid;
        else latRange[1] = mid;
      }
      isEven = !isEven;
    }
  }

  return {
    lat: (latRange[0] + latRange[1]) / 2,
    lng: (lngRange[0] + lngRange[1]) / 2,
  };
}

const NEIGHBOR_OFFSETS = [
  [1, 0], [1, 1], [0, 1], [-1, 1],
  [-1, 0], [-1, -1], [0, -1], [1, -1],
];

/** Returns the geohash cell plus its 8 neighbors, so a bounding search
 *  never misses candidates that sit just across a cell boundary. */
export function neighborGeohashes(lat: number, lng: number, precision: number): string[] {
  const cells = new Set<string>();
  cells.add(encodeGeohash(lat, lng, precision));

  const cellSizeLat = 180 / Math.pow(2, Math.floor((precision * 5) / 2));
  const cellSizeLng = 360 / Math.pow(2, Math.ceil((precision * 5) / 2));

  for (const [dLat, dLng] of NEIGHBOR_OFFSETS) {
    const neighborLat = Math.max(-90, Math.min(90, lat + dLat * cellSizeLat));
    const neighborLng = ((lng + dLng * cellSizeLng + 540) % 360) - 180;
    cells.add(encodeGeohash(neighborLat, neighborLng, precision));
  }

  return Array.from(cells);
}

/** Picks a geohash precision whose cell width roughly matches the search
 *  radius so the prefix filter stays selective without excluding matches. */
export function precisionForRadiusMiles(radiusMiles: number): number {
  if (radiusMiles <= 8) return 5; // ~4.9km cells
  if (radiusMiles <= 25) return 4; // ~39km cells
  return 3; // ~156km cells
}
