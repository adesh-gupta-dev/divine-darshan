'use client';
import experienceCopy from '@/content/translations/experience-copy.json';
import {useLayoutEffect,useSyncExternalStore} from 'react';
import type {PhysicalInteraction} from '@/features/interaction/lib/physical-interaction';
import type {ShrineRituals,PhysicalObject} from '@/features/pooja/domain/physical-rituals';
import type {RitualState} from '@/features/pooja/domain/ritual-state';

// These invisible focus anchors belong to the main React DOM tree. Their
// positions follow the 3D objects; they never form an action menu or toolbar.
export function PhysicalAccess({engine,config,state,onTap,locale='en'}:{locale?:'en'|'hi';engine:PhysicalInteraction;config:ShrineRituals;state:RitualState;onTap:(item:PhysicalObject,index:number)=>void}){
 const snapshot=useSyncExternalStore(engine.subscribe,engine.getSnapshot,engine.getSnapshot);
 useLayoutEffect(()=>engine.wake(),[engine,config,snapshot.ready]);
 if(!snapshot.ready)return null;
 return <div className="physical-access">{config.objects.map(item=>{
  const used=item.ritual==='flower'?state.flowers:item.ritual==='bilva'?state.bilva:item.ritual==='prasad'?state.prasadItems:[];
  const remaining=Array.from({length:item.count},(_,i)=>i).filter(i=>!used.some(o=>(o.sourceIndex??o.slot)===i)),help=`physical-${config.id}-${item.ritual}-help`;
  function key(e:React.KeyboardEvent){
   if(e.key==='Escape'){engine.cancel();return;}
   if(e.key===' '||e.key==='Enter'){
    e.preventDefault();if(e.repeat)return;if(item.mode==='tap'){onTap(item,0);return;}
    if(!engine.getSnapshot().held)engine.begin(item,remaining[0]??0,-1);
    engine.assist();if(item.mode==='consume')engine.release(-1);return;
   }
   if(engine.pointer!==-1||!engine.getSnapshot().held||!e.key.startsWith('Arrow'))return;
   e.preventDefault();const p=engine.desired.clone();
   if(item.ritual==='aarti'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const a=Math.atan2(p.y-item.zone.center[1],p.x)+(e.key==='ArrowRight'?-.24:.24);engine.move([Math.cos(a)*config.animations.aartiRadius,item.zone.center[1]+Math.sin(a)*.57,.83],true,-1);return;}
   p.x+=e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0;p.y+=e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0;engine.move(p.toArray(),true,-1);
  }
  return <span key={item.ritual} ref={node=>{engine.setAnchor(item.ritual,node);}} className="physical-anchor"><button className="physical-focus" aria-label={item.name} aria-describedby={help} data-object={item.ritual} disabled={!remaining.length&&item.mode==='consume'&&item.ritual!=='chandan'} onFocus={()=>engine.hover(item.name)} onBlur={()=>{if(engine.pointer===-1)engine.cancel();engine.hover(null);}} onKeyDown={key} onKeyUp={e=>{if((e.key===' '||e.key==='Enter')&&engine.pointer===-1){e.preventDefault();engine.release(-1);}}}><span id={help}>{locale==='hi'?experienceCopy[(item.mode==='tap'?'Enter to activate':item.mode==='consume'?'Enter to pick up and offer':'Hold Space to lift; arrows to move; release to return') as keyof typeof experienceCopy]:(item.mode==='tap'?'Enter to activate':item.mode==='consume'?'Enter to pick up and offer':'Hold Space to lift; arrows to move; release to return')}. {locale==='hi'?experienceCopy['Escape cancels.']:'Escape cancels.'}</span></button></span>;
 })}</div>;
}
