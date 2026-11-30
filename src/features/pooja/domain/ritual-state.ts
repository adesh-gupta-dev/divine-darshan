import type {Ritual} from '@/features/pooja/types';
import type {Point3} from '@/lib/three/types';

export type Offering = {id: number; slot: number; sourceIndex?:number};
export type RitualState = {
  ritual: Ritual|null; pouring: boolean; bilva: Offering[]; flowers: Offering[];
  chandan: boolean; diya: boolean; aarti: boolean; autoAarti: boolean;
  bell: number; prasad: boolean; prasadItems:Offering[]; offered: Ritual[]; revision: number;
};
export const initialRitualState: RitualState = {
  ritual: null, pouring: false, bilva: [], flowers: [], chandan: false,
  diya: false, aarti: false, autoAarti: false, bell: 0, prasad: false, prasadItems:[], offered: [], revision: 0,
};
export function parseRitualState(input:unknown):RitualState|null{
 if(!input||typeof input!=='object')return null;const value=input as RitualState;
 if(['chandan','diya','prasad'].some(key=>typeof value[key as keyof RitualState]!=='boolean')||!Number.isSafeInteger(value.revision)||value.revision<0||!Number.isSafeInteger(value.bell)||value.bell<0)return null;
 const list=(items:unknown,limit:number)=>Array.isArray(items)&&items.length<=limit&&items.every(item=>item&&Number.isSafeInteger(item.id)&&Number.isInteger(item.slot)&&item.slot>=0&&item.slot<limit&&(item.sourceIndex===undefined||Number.isInteger(item.sourceIndex)&&item.sourceIndex>=0&&item.sourceIndex<limit));
 if(!list(value.flowers,14)||!list(value.bilva,9)||!list(value.prasadItems??[],5)||!Array.isArray(value.offered)||value.offered.some(r=>!['water','bilva','flower','chandan','diya','aarti','bell','prasad'].includes(r)))return null;
 return {...initialRitualState,flowers:value.flowers,bilva:value.bilva,prasadItems:value.prasadItems??[],chandan:value.chandan,diya:value.diya,prasad:value.prasad,bell:value.bell,offered:[...new Set(value.offered)],revision:value.revision};
}
export type RitualAction =
  | {type: 'offer'; ritual: Ritual; slot?: number; sourceIndex?:number}
  | {type: 'pour'; active: boolean}
  | {type: 'auto'; active: boolean}
  | {type:'restore';state:RitualState}
  | {type: 'leave'} | {type: 'reset'};
export type DropHit = {ritual: Ritual; point: Point3};
export function ritualReducer(state: RitualState, action: RitualAction): RitualState {
  if(action.type==='restore')return {...action.state,ritual:null,pouring:false,aarti:false,autoAarti:false,revision:Math.max(state.revision,action.state.revision)+1};
  if (action.type === 'reset') return {...initialRitualState, revision: state.revision + 1};
  if (action.type === 'leave') return {...state, ritual: null, pouring: false, aarti: false, autoAarti: false};
  if (action.type === 'auto') return {...state, autoAarti: action.active};
  if (action.type === 'pour') return {...state, pouring: action.active, offered: action.active || !state.pouring ? state.offered : [...new Set([...state.offered, 'water' as Ritual])]};
  const r = action.ritual;
  const next = {...state, ritual: r, pouring: false, aarti: r === 'aarti', autoAarti: false, revision: state.revision + 1,
    offered: r === 'water' ? state.offered : [...new Set([...state.offered, r])]};
  if (r === 'bilva' || r === 'flower'||r==='prasad') {
    const key = r === 'bilva' ? 'bilva' : r==='flower'?'flowers':'prasadItems';
    const limit = action.sourceIndex!==undefined?(r==='prasad'?5:6):r==='bilva'?9:r==='flower'?14:5;
    const items = state[key];
    if (items.length < limit&&!items.some(item=>action.sourceIndex!==undefined&&item.sourceIndex===action.sourceIndex)) {
      let slot = action.slot ?? items.length;
      for (let i = 0; i < limit && items.some(item => item.slot === slot); i++) slot = (slot + 1) % limit;
      next[key] = [...items, {id: next.revision, slot,sourceIndex:action.sourceIndex}];
    }
  }
  if (r === 'chandan') next.chandan = true;
  if (r === 'diya') next.diya = true;
  if (r === 'bell') next.bell++;
  if (r === 'prasad') next.prasad = true;
  return next;
}
