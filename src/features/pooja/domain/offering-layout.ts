import type {Ritual} from '@/features/pooja/types';
import type {Point3} from '@/lib/three/types';

export const PRASAD_PLATE:Point3=[-1.25,.465,1.5];
export const TARGETS: Record<Ritual, {position: Point3; scale: Point3; label: string}> = {
  water: {position: [0, 2.04, -.45], scale: [.3, .23, .3], label: 'Pour onto the crown'},
  bilva: {position: [0, 1.77, -.45], scale: [.57, .36, .57], label: 'Offer bilva on the Shivling'},
  flower: {position: [0, .665, -.45], scale: [1, 1, 1], label: 'Place flowers around the base'},
  chandan: {position: [0, 1.36, .125], scale: [.29, .19, .09], label: 'Apply chandan on the forehead'},
  diya: {position: [1.5, .4, .65], scale: [.32, .28, .32], label: 'Light this diya'},
  aarti: {position: [0, 1.08, 1.15], scale: [.67, .54, .25], label: 'Bring the thali in front'},
  bell: {position: [-2.25, 3.13, 1], scale: [.35, .4, .35], label: 'Ring the hanging bell'},
  prasad: {position: [PRASAD_PLATE[0], PRASAD_PLATE[1]+.1, PRASAD_PLATE[2]], scale: [.39, .26, .39], label: 'Place prasad on the plate'},
};
export function getDropTarget(ritual:Ritual,forehead?:Point3){
  if(!forehead)return TARGETS[ritual];
  if(ritual==='chandan')return {...TARGETS.chandan,position:forehead,label:'Offer chandan at the forehead'};
  if(ritual==='flower')return {...TARGETS.flower,position:[0,.53,-.45] as Point3,label:'Place flowers on the shrine platform'};
  return TARGETS[ritual];
}
export function offeringSlot(ritual: 'bilva'|'flower', point: Point3 | undefined, count: number) {
  const slots = ritual === 'bilva' ? 9 : 14;
  if (!point) return count % slots;
  const angle = Math.atan2(point[0], point[2] + .45);
  return Math.round(((angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * slots) % slots;
}
