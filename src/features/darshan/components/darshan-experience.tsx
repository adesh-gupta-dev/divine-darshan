'use client';
import {DarshanSettings} from './darshan-settings';
import {GuidedPooja} from './guided-pooja';
import {LegacyLanding} from './legacy-landing';
import {SceneBoundary,Fallback} from './scene-fallback';
import {useExperiencePreferences} from '@/features/darshan/hooks/use-experience-preferences';
import {useGuideProgress} from '@/features/darshan/hooks/use-guide-progress';
import {useDevotionalAudio} from '@/features/audio/hooks/use-devotional-audio';
import {useShrineRitualState} from '@/features/pooja/hooks/use-shrine-ritual-state';
import type {Ritual} from '@/features/pooja/types';
import dynamic from 'next/dynamic';
import {useCallback,useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import {ArrowRight,ArrowLeft,ChevronDown,Menu,RotateCcw,Settings2,Volume2,VolumeX,X,ZoomIn} from 'lucide-react';
import {motion} from 'framer-motion';
import {Button} from '@/components/ui/button';
import {shrinePath,localized,type Locale} from '@/content/site-content';
import experienceCopy from '@/content/translations/experience-copy.json';
import {usePrivacy} from '@/features/privacy/components/privacy-provider';
import {PhysicalAccess} from '@/features/interaction/components/physical-access';
import {getDeity,deities,type DeityId} from '@/features/deities/domain/deities';
import {shrineSteps,steps as shivaSteps} from '@/content/pooja-guides';
import {createPhysicalInteraction} from '@/features/interaction/lib/physical-interaction';
import {shrineRituals,type PhysicalObject} from '@/features/pooja/domain/physical-rituals';
import {initialRitualState,ritualReducer} from '@/features/pooja/domain/ritual-state';
import {bellSound,startWater,stopWater,stopTempleEffects} from '@/features/audio/lib/temple-audio';

const TempleScene=dynamic(()=>import('@/features/temple/components/temple-scene'),{ssr:false,loading:()=> <div className="scene-loading">Preparing the sanctum…</div>});




export default function Darshan({initialDeity='shiva',embedded=false,locale='en',onExit}:{initialDeity?:DeityId;embedded?:boolean;locale?:Locale;onExit?:()=>void}={}){
const Container=embedded?'div':'main',ExperienceHeading=embedded?'h2':'h1';
const t=useCallback((en:string)=>locale==='hi'?experienceCopy[en as keyof typeof experienceCopy]??en:en,[locale]);
const {config:privacyConfig}=usePrivacy();
const [deityId,setDeityId]=useState<DeityId>(initialDeity);
const deity=getDeity(deityId);
const steps=useMemo(()=>deityId==='shiva'?shivaSteps:shrineSteps(deity),[deity,deityId]);
const {reducedOS,motionOff,low,setLow,flat,setFlat,setReduced,volume,setVolume,webgl,mounted}=useExperiencePreferences();
const [menu,setMenu]=useState(false),[settings,setSettings]=useState(false),[worship,setWorship]=useState(embedded),[guided,setGuided]=useState(false),[message,setMessage]=useState('Take a moment to settle in.');
const {ritualState,dispatch,shrineCache}=useShrineRitualState(initialDeity,deityId);
const {step,completed,storage,cloudProgress,save,restoreGuide,toggleCloudProgress}=useGuideProgress(deityId,initialDeity,steps.length);
const {audio,audioAvailable,playing,audioKind,play,setPlaying}=useDevotionalAudio(deityId,volume,setMessage);
useEffect(()=>{if(!embedded)document.title=`${deity.name} | Divine Darshan`;},[deity.name,embedded]);
const {pouring,bilva:bilvaItems,flowers:flowerItems,chandan,diya,bell,offered}=ritualState;
const bilva=bilvaItems.length,flowers=flowerItems.length;
const [cameraReset,setCameraReset]=useState(0),[showHint,setShowHint]=useState(true);
const volumeRef=useRef(volume);volumeRef.current=volume;
const engine=useMemo(()=>createPhysicalInteraction({pour:active=>{dispatch({type:'pour',active});if(active)startWater(volumeRef.current);else stopWater();},offer:(item,index)=>{dispatch({type:'offer',ritual:item.ritual,sourceIndex:item.mode==='consume'?index:undefined});setMessage(`${item.name} offered.`);},hint:()=>{setShowHint(false);setMessage('');}}),[dispatch]);
const interaction=useSyncExternalStore(engine.subscribe,engine.getSnapshot,engine.getSnapshot);
const config=useMemo(()=>{const value=shrineRituals(deityId,low);if(locale==='hi')return {...value,objects:value.objects.map(item=>({...item,name:t(item.name),zone:{...item.zone,label:t(item.zone.label)}}))};return value;},[deityId,low,locale,t]);
const scene=useRef<HTMLElement>(null),current=steps[Math.min(step,steps.length-1)];
useEffect(()=>{const requested=new URLSearchParams(location.search).get('deity');if(requested&&deities.some(d=>d.id===requested))beginRef.current(false,getDeity(requested).id);if(embedded)beginRef.current(new URLSearchParams(location.search).get('guide')==='1',initialDeity);},[embedded,initialDeity]);
const endPour=useCallback(()=>{engine.cancel();stopWater();},[engine]);
useEffect(()=>{const stop=()=>endPour();const visibility=()=>{if(document.hidden){endPour();audio.current?.pause();dispatch({type:'leave'});}};window.addEventListener('blur',stop);document.addEventListener('visibilitychange',visibility);return()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',visibility);};},[endPour,audio,dispatch]);

function begin(g=false,id:DeityId=deityId){
 if(embedded&&id!==deityId){endPour();shrineCache.current[deityId]=ritualReducer(ritualState,{type:'leave'});try{sessionStorage.setItem('dd-ritual-state-v1',JSON.stringify(shrineCache.current));}catch{}location.assign(shrinePath(id,locale)+'?enter=1');return;}
 if(id!==deityId){
   endPour();engine.cancel();audio.current?.pause();
   shrineCache.current[deityId]=ritualReducer(ritualState,{type:'pour',active:false});
   dispatch({type:'restore',state:shrineCache.current[id]??initialRitualState});
   setDeityId(id);restoreGuide(id);

 }
 setWorship(true);setGuided(g);setCameraReset(n=>n+1);
 setMessage(g?'Follow the guide at your own pace.':`Welcome to the ${getDeity(id).name} shrine. Touch a pooja object.`);
 const url=new URL(location.href);if(!embedded){url.searchParams.set('deity',id);url.hash='home';history.replaceState(null,'',url);}
 scene.current?.scrollIntoView({behavior:motionOff?'instant':'smooth',block:'start'});
}
const beginRef=useRef(begin);beginRef.current=begin;
const enterTemple=useCallback(()=>{if(!worship)beginRef.current(false);},[worship]);
const onTap=useCallback((item:PhysicalObject,_index:number)=>{dispatch({type:'offer',ritual:item.ritual});if(item.ritual==='bell')bellSound(volumeRef.current);setMessage(item.ritual==='diya'?'The diya is burning.':'The bell rings in the sanctum.');setShowHint(false);},[dispatch]);
useEffect(()=>{engine.clear();stopTempleEffects();},[flat,worship,low,deityId,engine]);
function reset(){endPour();engine.clear();dispatch({type:'reset'});setMessage('The offerings have been cleared.');}
function next(delta:number){endPour();dispatch({type:'leave'});save(Math.max(0,Math.min(steps.length-1,step+delta)),false);}

function findObject(ritual:Ritual){(document.querySelector(`[data-object="${ritual}"]`) as HTMLButtonElement|null)?.focus();scene.current?.scrollIntoView({behavior:motionOff?'instant':'smooth',block:'start'});}
const fallback=<Fallback deity={deity} onEnter={()=>begin(false)}/>;
return <Container lang={locale}><header className="topbar"><a className="brand" href="#home"><span className="om">ॐ</span><span>Divine Darshan<small>THE SACRED EXPERIENCE</small></span></a><nav className={menu?'nav open':'nav'} onClick={()=>setMenu(false)}><a href="#home">{t('Home')}</a><a href={embedded?localized('/temple',locale):'#deities'}>{t('Gods & Goddesses')}</a><a href={embedded?localized('/guides',locale):'#pooja'}>{t('Pooja Vidhi')}</a><a href={embedded?localized('/guides/mantra-and-aarti',locale):'#mantras'}>{t('Mantras')}</a><a href={embedded?localized('/festivals',locale):'#festivals'}>{t('Festivals')}</a><a href={embedded?localized('/about',locale):'#about'}>{t('About')}</a></nav><div className="nav-actions"><button className="icon-btn" onClick={()=>setVolume(v=>v?0:.55)} aria-label={volume?'Mute audio':'Unmute audio'}>{volume?<Volume2 size={19}/>:<VolumeX size={19}/>}</button><button className="icon-btn" onClick={()=>setSettings(s=>!s)} aria-label={t('Display and audio settings')} aria-expanded={settings}><Settings2 size={19}/></button><button className="icon-btn mobile-menu" onClick={()=>setMenu(v=>!v)} aria-label="Toggle navigation">{menu?<X/>:<Menu/>}</button></div></header>
{settings&&<DarshanSettings t={t} low={low} motionOff={motionOff} reducedOS={reducedOS} flat={flat} volume={volume} cloudProgress={cloudProgress} serverProgress={privacyConfig.serverProgress} onClose={()=>setSettings(false)} onLowChange={setLow} onReducedChange={setReduced} onFlatChange={setFlat} onVolumeChange={setVolume} onCloudProgressChange={toggleCloudProgress} onReset={reset}/>}
<section id="home" ref={scene} className={`hero ${worship?'worship':''} ${motionOff?'reduced':''} physical-temple`}><div className="stage" role="region" aria-label={`Interactive ${deity.name} temple scene`}>{mounted&&webgl&&!flat?<SceneBoundary fallback={fallback}><TempleScene deity={deity} state={ritualState} engine={engine} config={config} enabled={worship} reduced={motionOff} low={low} cameraReset={cameraReset} onTap={onTap} onEnter={enterTemple}/></SceneBoundary>:fallback}{worship&&webgl&&!flat&&<PhysicalAccess locale={locale} engine={engine} config={config} state={ritualState} onTap={onTap}/>}</div><div className="hero-shade"/><div className="scene-meta"><span className="live-dot"/> {deityId==='shiva'?'SHIVA SANCTUM':deity.name.toUpperCase()} <span className="meta-separator"/> KASHI-INSPIRED</div><div className="scene-mode"><span>{webgl&&!flat?'3D DARSHAN':'2D DARSHAN'}</span><span><ZoomIn size={14}/> Orbit &middot; Zoom</span><button className="camera-reset" onClick={()=>setCameraReset(n=>n+1)}><RotateCcw size={14}/><span>{t('Reset view')}</span></button></div>


{!worship?<motion.div className="hero-copy" initial={motionOff?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.7}}><div className="eyebrow"><span/> A MOMENT WITH THE DIVINE <span/></div><h1 lang="hi">{deityId==='shiva'?<>{'\u0939\u0930 \u0939\u0930'} <em>{deity.hi}</em></>:deity.hi}</h1><p>Experience the divine.<br/>Perform your pooja with devotion.</p><div className="hero-buttons"><Button onClick={()=>begin(true)}>Start Pooja <ArrowRight size={18}/></Button><Button variant="outline" asChild><a href={embedded?localized('/guides',locale):'#pooja'}>{t('Explore Pooja Vidhi')}</a></Button></div><a href={embedded?localized('/temple',locale):'#deities'} className="scroll-hint">DISCOVER MORE <ChevronDown size={15}/></a></motion.div>:<><div className="worship-heading"><button className="back-link" onClick={()=>{endPour();dispatch({type:'leave'});setWorship(false);audio.current?.pause();onExit?.();}}><ArrowLeft size={16}/> {t('Back to darshan')}</button><ExperienceHeading lang="hi">{deity.greeting}</ExperienceHeading><p>{deity.name} &middot; {t('Digital worship')}</p><label className="shrine-switcher"><span>{t('Visit a shrine')}</span><select aria-label={t('Choose a shrine')} value={deityId} onChange={e=>begin(false,e.target.value as DeityId)}>{deities.map(d=><option key={d.id} value={d.id}>{locale==='hi'?d.hi:d.name}</option>)}</select></label></div>{showHint&&!interaction.ritual&&<p className="physical-intro">{t('Touch a pooja object. Hold and move it toward the deity.')}</p>}<output className="sr-only" role="status" aria-live="polite" data-physical-state={interaction.phase} data-ritual={interaction.ritual??""} data-source-index={interaction.index} data-held={interaction.held} data-pouring={pouring} data-diya={diya} data-chandan={chandan} data-flowers={flowers} data-bilva={bilva} data-prasad={ritualState.prasadItems.length} data-aarti={offered.includes('aarti')} data-bell={bell}>{message}</output></>}
</section>
{worship&&guided&&<GuidedPooja deity={deity} deityId={deityId} current={current} steps={steps} completed={completed} step={step} audioAvailable={audioAvailable} playing={playing} audioKind={audioKind} storage={storage} t={t} play={play} next={next} save={save} onFindObject={findObject}/>}
{!embedded&&<LegacyLanding deity={deity} deityId={deityId} steps={steps} step={step} completed={completed} audioAvailable={audioAvailable} playing={playing} audioKind={audioKind} begin={begin} save={save} play={play}/>}<audio ref={audio} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setPlaying(false)} preload="none"/></Container>;
}
