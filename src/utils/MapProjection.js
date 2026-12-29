import * as THREE_NS from 'three';

export const originLat = 18.9249;
export const originLon = 72.8310;
export function project(lat, lon, elevation = 0) {
  const metersPerLat = 111320;
  const metersPerLon = 111320 * Math.cos(originLat * Math.PI / 180);
  return new THREE_NS.Vector3((lon - originLon) * metersPerLon, elevation, -(lat - originLat) * metersPerLat);
}
