import assert from 'assert';
import { readFileSync } from 'fs';
import path from 'path';
import { FeatureCollection, getSegmentToPoi } from '../src/getSegmentToPoi';

const geojsonPath = path.resolve(__dirname, '../route-arga-1.geojson');
const geojson: FeatureCollection = JSON.parse(readFileSync(geojsonPath, 'utf8'));

const userLon = -1.6138418090147582;
const userLat = 42.82054046107976;
const poiSlug = 'confluencia-arga-ulzama';

const route = geojson.features.find(
  (feature) => feature.properties?.kind === 'route' && feature.geometry?.type === 'LineString'
);

if (!route || !Array.isArray(route.geometry.coordinates)) {
  throw new Error('Route feature missing from test data');
}

const segment = getSegmentToPoi(geojson, userLon, userLat, poiSlug, true);

assert.strictEqual(segment.type, 'LineString');
assert.strictEqual(segment.coordinates.length, 32);
assert.deepStrictEqual(segment.coordinates[0], route.geometry.coordinates[0]);
assert.deepStrictEqual(segment.coordinates[segment.coordinates.length - 1], route.geometry.coordinates[31]);

console.log('getSegmentToPoi test passed: segment length', segment.coordinates.length);
