import type {Ritual} from '@/features/pooja/types';
import type {Point3} from '@/lib/three/types';

export type DeityId='shiva'|'ganesh'|'vishnu'|'lakshmi'|'durga'|'hanuman'|'krishna'|'ram';
export type Deity={id:DeityId;name:string;hi:string;symbol:string;note:string;greeting:string;color:string;robe:string;forehead:Point3;offerings:readonly Ritual[]};
const shared:readonly Ritual[]=['flower','chandan','diya','aarti','bell','prasad'];
export const deities:readonly Deity[]=[
  {id:'shiva',name:'Bhagwan Shiva',hi:'महादेव',symbol:'ॐ',note:'Shivling · Jal Abhishek & bilva',greeting:'ॐ नमः शिवाय',color:'#53616a',robe:'#a16c30',forehead:[0,1.36,.125],offerings:['water','bilva',...shared]},
  {id:'ganesh',name:'Shri Ganesh',hi:'श्री गणेश',symbol:'श्री',note:'Ganesh shrine · Flowers & Aarti',greeting:'श्री गणेशाय नमः',color:'#bf8551',robe:'#b8552a',forehead:[0,2.29,-.04],offerings:shared},
  {id:'vishnu',name:'Shri Vishnu',hi:'श्री विष्णु',symbol:'श्री',note:'Vishnu shrine · Flowers & Aarti',greeting:'ॐ नमो नारायणाय',color:'#4c8095',robe:'#d6aa40',forehead:[0,2.29,-.07],offerings:shared},
  {id:'lakshmi',name:'Maa Lakshmi',hi:'माँ लक्ष्मी',symbol:'श्री',note:'Lotus shrine · Diya & Aarti',greeting:'श्री महालक्ष्म्यै नमः',color:'#c6966b',robe:'#a53840',forehead:[0,2.29,-.07],offerings:shared},
  {id:'durga',name:'Maa Durga',hi:'माँ दुर्गा',symbol:'श्री',note:'Durga shrine · Flowers & Aarti',greeting:'श्री दुर्गायै नमः',color:'#bf8b62',robe:'#a6312f',forehead:[0,2.29,-.07],offerings:shared},
  {id:'hanuman',name:'Shri Hanuman',hi:'श्री हनुमान',symbol:'राम',note:'Hanuman shrine · Diya & Aarti',greeting:'श्री हनुमते नमः',color:'#bc7549',robe:'#ba5c25',forehead:[0,2.29,-.02],offerings:shared},
  {id:'krishna',name:'Shri Krishna',hi:'श्री कृष्ण',symbol:'श्री',note:'Krishna shrine · Flowers & Aarti',greeting:'श्री कृष्णाय नमः',color:'#477d9d',robe:'#dbb14b',forehead:[0,2.29,-.07],offerings:shared},
  {id:'ram',name:'Shri Ram',hi:'श्री राम',symbol:'राम',note:'Ram shrine · Flowers & Aarti',greeting:'श्री राम जय राम',color:'#708f84',robe:'#d8a148',forehead:[0,2.29,-.07],offerings:shared},
];
export function getDeity(id:string|null|undefined):Deity{return deities.find(d=>d.id===id)??deities[0];}


