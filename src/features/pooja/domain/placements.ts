import type {DeityId} from '@/features/deities/domain/deities';
import type {Ritual} from '@/features/pooja/types';
import type {Point3} from '@/lib/three/types';
import {shivaCrownY} from '@/features/deities/domain/shiva-layout';
import samagri from '@/features/pooja/assets/samagri-manifest.json';
import {Vector3,type Ray} from 'three';
import type {PhysicalObject} from '@/features/pooja/domain/physical-rituals';

export function sourcePosition(object:PhysicalObject,index:number):Point3{
 if(object.count===1)return [...object.rest];
 const a=index*Math.PI*2/object.count,r=object.ritual==='bilva'?.13:.14;
 return [object.rest[0]+Math.cos(a)*r,object.rest[1],object.rest[2]+Math.sin(a)*r];
}
export function pickSourceIndex(object:PhysicalObject,available:number[],ray:Ray){
 const point=new Vector3();let selected=available[0]??0,best=Infinity;
 for(const index of available){point.set(...sourcePosition(object,index));point.y+=samagri[object.asset].height*object.scale*.5;const distance=ray.distanceSqToPoint(point);if(distance<best){best=distance;selected=index;}}
 return selected;
}
export function offeringPosition(id:DeityId,ritual:Ritual,index:number):Point3{
 const a=index*2.39996;
 if(ritual==='bilva'){const r=.10+(index%3)*.09;return [Math.cos(a)*r,shivaCrownY(r)+.012,-.45+Math.sin(a)*r];}
 if(ritual==='prasad')return [1.16+(index%2)*.14,.315,.05+Math.floor(index/2)*.13];
 const r=id==='shiva'?1.01:.82;
 return [Math.cos(a)*r,id==='shiva'?.655:.315,-.45+Math.sin(a)*(id==='shiva'?.77:.72)];
}
