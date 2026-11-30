import type {Point3} from '@/lib/three/types';

// Shared geometry coordinates keep the vessel, water, stone and offerings aligned.
export const SHIVA={
  origin:[0,.31,-.45] as Point3,
  radius:.55,bodyBottom:.60,shoulder:1.66,crown:1.98,basin:.605,
  vessel:[0,2.50,-.45] as Point3,
  vesselHeight:.84,chainCeiling:3.78,
  drainEnd:[1.68,.595,-.45] as Point3,
};
export function shivaCrownY(radius:number){
  return SHIVA.shoulder+(SHIVA.crown-SHIVA.shoulder)*Math.sqrt(Math.max(0,1-(radius/SHIVA.radius)**2));
}
export function shivaProfile(offset=0):Point3[] {
  return [
    [.50+offset,SHIVA.bodyBottom+offset,0],
    [.54+offset,SHIVA.bodyBottom+.04+offset,0],
    [SHIVA.radius+offset,SHIVA.bodyBottom+.09+offset,0],
    [SHIVA.radius+offset,SHIVA.shoulder+offset,0],
    ...Array.from({length:24},(_,i)=>{const a=(i+1)*Math.PI/48;return [SHIVA.radius*Math.cos(a)+offset,SHIVA.shoulder+(SHIVA.crown-SHIVA.shoulder)*Math.sin(a)+offset,0] as Point3;}),
  ];
}
export const JALADHARI_PROFILE:[number,number][]=[
  [.018,0],[.045,.02],[.05,.06],[.12,.09],[.18,.13],[.30,.19],
  [.39,.28],[.43,.39],[.42,.50],[.35,.62],[.29,.69],[.29,.77],
  [.36,.82],[.37,.84],[.335,.84],[.325,.81],[.265,.77],[.265,.69],
  [.325,.60],[.395,.49],[.40,.39],[.36,.29],[.28,.21],[.16,.15],
  [.085,.10],[.018,.04],[.018,0],
];
