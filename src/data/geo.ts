export type LatLon = { lat: number; lon: number };

// Ponto dentro de polígono (GeoJSON usa [lon, lat]).
export function pointInRing(p: LatLon, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const hit = yi > p.lat !== yj > p.lat && p.lon < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

export function pointInGeoJSON(p: LatLon, geo: { type: string; coordinates: any }): boolean {
  if (geo.type === 'Polygon') return pointInRing(p, geo.coordinates[0]);
  if (geo.type === 'MultiPolygon') return geo.coordinates.some((poly: number[][][]) => pointInRing(p, poly[0]));
  return false;
}

export function distanceKm(a: LatLon, b: LatLon): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// Grade de pontos sobre uma área, para o mapa animado.
export function buildGrid(bbox: { south: number; north: number; west: number; east: number }, rows: number, cols: number): LatLon[] {
  const pts: LatLon[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lat = bbox.north - ((bbox.north - bbox.south) * r) / (rows - 1);
      const lon = bbox.west + ((bbox.east - bbox.west) * c) / (cols - 1);
      pts.push({ lat: +lat.toFixed(3), lon: +lon.toFixed(3) });
    }
  }
  return pts;
}

export const PARANA_BBOX = { south: -26.8, north: -22.4, west: -54.7, east: -48.0 };

// Área da grade do mapa: o Paraná com uma margem, para as cores não terminarem num quadrado em cima do estado.
export const MAPA_BBOX = { south: -28.2, north: -20.6, west: -56.4, east: -46.4 };
