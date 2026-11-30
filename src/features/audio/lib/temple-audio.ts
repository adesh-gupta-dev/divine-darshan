

// Procedurally generated environmental effects, not temple recordings.
let ctx:AudioContext|undefined; let water:AudioBufferSourceNode|undefined; let waterGain:GainNode|undefined; let waterFilter:BiquadFilterNode|undefined;let noise:AudioBuffer|undefined;
const bells:{stop:()=>void}[]=[];
function context(){ctx??=new AudioContext(); if(ctx.state==='suspended')void ctx.resume();return ctx;}
export function bellSound(volume:number){if(!volume)return;try{const c=context();while(bells.length>=2)bells.shift()?.stop();const oscillators:OscillatorNode[]=[];const voice={stop:()=>oscillators.forEach(o=>{try{o.stop();}catch{}})};bells.push(voice);for(const [i,f] of [396,1054,1587,2330].entries()){const o=c.createOscillator(),g=c.createGain(),pan=c.createStereoPanner();pan.pan.value=.32;oscillators.push(o);o.frequency.value=f;g.gain.setValueAtTime(Math.max(.0001,volume*.11/(i+1)),c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+2.8-i*.35);o.connect(g).connect(pan).connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect();pan.disconnect();if(i===0){const index=bells.indexOf(voice);if(index>=0)bells.splice(index,1);}};o.start();o.stop(c.currentTime+3);}}catch{}}
export function startWater(volume:number){if(water){setWaterVolume(volume);return;}try{const c=context();if(!noise){noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5;}water=c.createBufferSource();water.buffer=noise;water.loop=true;waterFilter=c.createBiquadFilter();waterFilter.type='bandpass';waterFilter.frequency.value=1900;waterFilter.Q.value=.45;waterGain=c.createGain();waterGain.gain.value=volume*.15;water.connect(waterFilter).connect(waterGain).connect(c.destination);water.start();}catch{}}
export function stopWater(){try{water?.stop();water?.disconnect();waterGain?.disconnect();waterFilter?.disconnect();}catch{}water=undefined;waterGain=undefined;waterFilter=undefined;}
export function setWaterVolume(v:number){if(waterGain)waterGain.gain.value=v*.15;}
export function stopTempleEffects(){stopWater();bells.splice(0).forEach(voice=>voice.stop());}
export function disposeTempleAudio(){stopWater();bells.splice(0).forEach(voice=>voice.stop());noise=undefined;if(ctx){void ctx.close().catch(()=>{});ctx=undefined;}}
