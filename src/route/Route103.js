import * as THREE from 'three';
import { project } from '../utils/MapProjection.js';

export const routePointsLatLon = [
  [18.9249,72.8310,'R.C. Church'],
  [18.9264,72.8302,'Colaba Causeway'],
  [18.9282,72.8293,'Electric House'],
  [18.9311,72.8281,'Hutatma Chowk'],
  [18.9330,72.8273,'Kala Ghoda'],
  [18.9357,72.8260,'CSMT / Fort'],
  [18.9383,72.8245,'Churchgate'],
  [18.9410,72.8230,'Marine Drive North'],
  [18.9438,72.8215,'Marine Drive'],
  [18.9465,72.8195,'Girgaon Chowpatty'],
  [18.9492,72.8167,'Walkeshwar Junction'],
  [18.9517,72.8135,'Malabar Hill'],
  [18.9541,72.8088,'Boot House'],
  [18.9562,72.8055,'Kamla Nehru Park']
];

export class Route103 {
  constructor() {
    this.stops = routePointsLatLon.map(([lat, lon, name], index) => ({ lat, lon, name, index, position: project(lat, lon, 0) }));
    this.points = this.stops.map(stop => stop.position.clone());
    this.spline = new THREE.CatmullRomCurve3(this.points, false, 'catmullrom', 0.42);
    this.length = this.spline.getLength();
  }

  pointAt(t) {
    return this.spline.getPointAt(THREE.MathUtils.clamp(t, 0, 1));
  }

  tangentAt(t) {
    return this.spline.getTangentAt(THREE.MathUtils.clamp(t, 0, 1)).normalize();
  }

  nearestProgress(position) {
    let bestT = 0;
    let bestDist = Infinity;
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const d = position.distanceToSquared(this.spline.getPointAt(t));
      if (d < bestDist) { bestDist = d; bestT = t; }
    }
    return bestT;
  }

  nextStopIndex(currentProgress) {
    for (let i = 0; i < this.stops.length; i++) {
      if (this.nearestProgress(this.stops[i].position) > currentProgress + 0.002) return i;
    }
    return this.stops.length - 1;
  }

  distanceToStop(position) {
    const progress = this.nearestProgress(position);
    const stopProgress = this.nearestProgress(this.stops[this.nextStopIndex(progress)]?.position || this.stops.at(-1).position);
    return Math.max(0, (stopProgress - progress) * this.length);
  }

  stopProgress(index) {
    return this.nearestProgress(this.stops[index].position);
  }
}
