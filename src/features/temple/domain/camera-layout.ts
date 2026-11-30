import type {Point3} from '@/lib/three/types';

export const CAMERA = {
  target: [0, 1.23, -.45] as Point3,
  position: [0, 2.48, 7.45] as Point3,
  near: .08, far: 45, minDistance: 4.1, maxDistance: 8.2,
  minPolar: 1.31, maxPolar: 1.50, maxAzimuth: .34,
};
export function framingFov(aspect: number) {
  return Math.min(68, Math.max(40, 2 * Math.atan(2.5 / (7.9 * Math.max(.3, aspect))) * 180 / Math.PI));
}
