import { readFileSync } from 'fs';
import path from 'path';
import { FeatureCollection, getSegmentToPoi } from '../src/getSegmentToPoi';

const geojsonPath = path.resolve(__dirname, '../route-arga-1.geojson');
const geojson: FeatureCollection = JSON.parse(readFileSync(geojsonPath, 'utf8'));

const userLon = -1.6138418090147582;
const userLat = 42.82054046107976;
const poiSlug = 'confluencia-arga-ulzama';

const segment = getSegmentToPoi(geojson, userLon, userLat, poiSlug, true);

console.log('Segmento usuario -> POI (total vértices):', segment.coordinates.length);
console.log('Primer punto:', segment.coordinates[0]);
console.log('Último punto:', segment.coordinates[segment.coordinates.length - 1]);
