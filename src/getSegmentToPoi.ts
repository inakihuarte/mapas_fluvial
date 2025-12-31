export type Position = [number, number];

export interface LineStringGeometry {
  type: 'LineString';
  coordinates: Position[];
}

export interface FeatureGeometry {
  type: string;
  coordinates: any;
}

export interface FeatureProperties {
  [key: string]: any;
  kind?: string;
  slug?: string;
  route_end_index?: number;
}

export interface Feature {
  type: 'Feature';
  properties: FeatureProperties;
  geometry: FeatureGeometry;
}

export interface FeatureCollection {
  type: 'FeatureCollection';
  features: Feature[];
}

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function haversineDistance(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const rLat1 = toRadians(lat1);
  const rLat2 = toRadians(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

function findNearestIndex(coordinates: Position[], lon: number, lat: number): number {
  let nearestIndex = 0;
  let nearestDistance = Infinity;

  coordinates.forEach(([coordLon, coordLat], index) => {
    const distance = haversineDistance(lon, lat, coordLon, coordLat);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

export function getSegmentToPoi(
  geojson: FeatureCollection,
  userLon: number,
  userLat: number,
  poiSlug: string,
  reverseDirection = false
): LineStringGeometry {
  if (geojson.type !== 'FeatureCollection') {
    throw new Error('Invalid GeoJSON: expected FeatureCollection');
  }

  const routeFeature = geojson.features.find(
    (feature) => feature.properties?.kind === 'route' && feature.geometry?.type === 'LineString'
  );

  if (!routeFeature || !Array.isArray(routeFeature.geometry.coordinates)) {
    throw new Error('Route feature with LineString geometry not found');
  }

  const poiFeature = geojson.features.find(
    (feature) => feature.properties?.kind === 'poi' && feature.properties?.slug === poiSlug
  );

  if (!poiFeature) {
    throw new Error(`POI with slug "${poiSlug}" not found`);
  }

  const routeCoordinates = routeFeature.geometry.coordinates as Position[];
  const userIndex = findNearestIndex(routeCoordinates, userLon, userLat);

  const endIndex = poiFeature.properties.route_end_index;
  if (typeof endIndex !== 'number' || endIndex < 0 || endIndex >= routeCoordinates.length) {
    throw new Error('Invalid or out-of-range route_end_index on POI');
  }

  const start = Math.min(userIndex, endIndex);
  const end = Math.max(userIndex, endIndex);
  const segment = routeCoordinates.slice(start, end + 1);

  if (reverseDirection && userIndex > endIndex) {
    segment.reverse();
  }

  return {
    type: 'LineString',
    coordinates: segment,
  };
}
