import manifest from '@/features/deities/assets/murti-manifest.json';
import type {DeityId} from '@/features/deities/domain/deities';
import type {Point3} from '@/lib/three/types';

export type MurtiAsset={desktop:string;mobile:string;displayScale:number;forehead:Point3;mobileForehead?:Point3;source:string;license:string;reviewedBy:string};
const assets:Partial<Record<DeityId,Omit<MurtiAsset,'forehead'|'mobileForehead'>&{forehead:number[];mobileForehead?:number[]}>>=manifest.assets;
const point3=(point:number[]|undefined):Point3|undefined=>point?.length===3&&point.every(Number.isFinite)?[point[0],point[1],point[2]]:undefined;
export function getMurtiAsset(id:DeityId):MurtiAsset|undefined{
  const asset=assets[id];if(!asset)return undefined;
  const forehead=point3(asset.forehead);if(!forehead)return undefined;
  return {...asset,forehead,mobileForehead:point3(asset.mobileForehead)};
}
export function murtiForehead(asset:MurtiAsset,low=false):Point3{
  const point=low&&asset.mobileForehead?asset.mobileForehead:asset.forehead;
  return [point[0]*asset.displayScale,.33+point[1]*asset.displayScale,-.45+point[2]*asset.displayScale];
}
