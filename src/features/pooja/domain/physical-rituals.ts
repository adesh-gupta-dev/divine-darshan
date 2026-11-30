import type {DeityId} from '@/features/deities/domain/deities';
import type {Ritual} from '@/features/pooja/types';
import {getMurtiAsset,murtiForehead} from '@/features/deities/lib/murti-assets';
import type {Point3} from '@/lib/three/types';
import samagri from '@/features/pooja/assets/samagri-manifest.json';

export type SamagriAsset=keyof typeof samagri;
export type PhysicalObject={ritual:Ritual;asset:SamagriAsset;container?:SamagriAsset;name:string;rest:Point3;scale:number;count:number;mode:'hold'|'consume'|'tap';zone:{center:Point3;size:Point3;label:string}};
export type ShrineRituals={id:DeityId;objects:PhysicalObject[];tilak:'tripundra'|'vertical'|'bindu'|'vaishnava';forehead:Point3;animations:{bellDamping:number;aartiRadius:number};abhishek:boolean};
const traditions:Record<DeityId,{tilak:ShrineRituals['tilak'];offset:number;abhishek:boolean;bilva:boolean}>={
 shiva:{tilak:'tripundra',offset:0,abhishek:true,bilva:true},ganesh:{tilak:'vertical',offset:-.08,abhishek:false,bilva:false},
 vishnu:{tilak:'vaishnava',offset:.02,abhishek:false,bilva:false},lakshmi:{tilak:'bindu',offset:.08,abhishek:false,bilva:false},
 durga:{tilak:'bindu',offset:.14,abhishek:false,bilva:false},hanuman:{tilak:'vertical',offset:-.06,abhishek:false,bilva:false},
 krishna:{tilak:'vaishnava',offset:.06,abhishek:false,bilva:false},ram:{tilak:'vaishnava',offset:-.02,abhishek:false,bilva:false},
};
export function shrineRituals(id:DeityId,low=false):ShrineRituals{
 const t=traditions[id],asset=getMurtiAsset(id),forehead:Point3=id==='shiva'?[0,1.39,.104]:asset?murtiForehead(asset,low):[0,2.2,.05];
 const objects:PhysicalObject[]=[];
 const add=(ritual:Ritual,asset:SamagriAsset,name:string,rest:Point3,center:Point3,size:Point3,mode:PhysicalObject['mode'],count=1,container?:SamagriAsset,scale=1)=>objects.push({ritual,asset,name,rest,zone:{center,size,label:ritual==='water'?'Hold above the Shivling':ritual==='aarti'?'Move clockwise':ritual==='chandan'?'Apply to the forehead':'Release to offer'},mode,count,container,scale});
 if(t.abhishek)add('water','kalash','Jal kalash',[-1.35,.515,.28],[0,2.42,-.45],[.44,.43,.42],'hold',1,undefined,.5);
 if(t.bilva)add('bilva','bilva','Bilva patra',[-1.38,.365,.94],[0,1.95,-.45],[.55,.3,.5],'consume',6,'bilva-plate',1.35);
 add('flower','flower','Flowers',[t.abhishek?-.70:-1.24,.45,.94],[0,t.abhishek?.85:.66,-.25],[1.15,.43,.72],'consume',6,'flower-basket');
 add('chandan','chandan','Chandan paste',[.52+t.offset,.397,.80],forehead,[.24,.27,.23],'consume',1,'chandan-bowl',1.8);
 add('diya','diya','Light the diya',[1.63,.304,.12],[1.63,.4,.12],[.2,.2,.2],'tap');
 add('aarti','aarti-thali','Aarti thali',[-1.20+t.offset,.03,2.20],[0,1.45,.83],[1.25,.9,.4],'hold');
 add('bell','bell','Ring the bell',[1.68,2.68,.38],[1.68,2.88,.38],[.25,.3,.25],'tap');
 add('prasad',id==='ganesh'?'modak':'prasad','Prasad',[1.18,.357,1.32],[1.24,.48,.10],[.31,.2,.32],'consume',5,'prasad-plate');
 return {id,objects,tilak:t.tilak,forehead,abhishek:t.abhishek,animations:{bellDamping:2.1,aartiRadius:id==='shiva'?.8:.65}};
}



export {samagri};
