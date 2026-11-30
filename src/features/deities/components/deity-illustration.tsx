import type {Deity} from '@/features/deities/domain/deities';

export function DeityIllustration({deity}:{deity:Deity}){
  const ganesh=deity.id==='ganesh',hanuman=deity.id==='hanuman';
  return <svg className="deity-illustration" viewBox="0 0 800 650" role="img" aria-label={`Illustrated ${deity.name} shrine`}>
    <defs><radialGradient id="shrine-glow"><stop stopColor="#73512c"/><stop offset="1" stopColor="#211913"/></radialGradient></defs>
    <rect width="800" height="650" fill="url(#shrine-glow)"/>
    <path d="M200 520V250a200 200 0 0 1 400 0v270" fill="#2d231b" stroke="#8a6741" strokeWidth="16"/>
    <ellipse cx="400" cy="535" rx="200" ry="32" fill="#766044"/>
    <ellipse cx="400" cy="490" rx="125" ry="25" fill={deity.robe}/>
    <path d="M310 485l40-160h100l40 160z" fill={deity.robe}/>
    {ganesh&&<><ellipse cx="322" cy="280" rx="38" ry="60" fill={deity.color}/><ellipse cx="478" cy="280" rx="38" ry="60" fill={deity.color}/></>}
    <ellipse cx="400" cy="295" rx={ganesh?64:48} ry="65" fill={deity.color}/>
    <path d="M350 240l18-60 32-34 32 34 18 60z" fill="#c79b50"/>
    <path d="M379 285h10m22 0h10" stroke="#29211c" strokeWidth="7" strokeLinecap="round"/>
    <path d="M400 260v20" stroke="#efcf8a" strokeWidth="5"/>
    {ganesh?<path d="M400 306q-10 90 30 70q20-12 4-22" fill="none" stroke={deity.color} strokeWidth="25" strokeLinecap="round"/>:hanuman?<ellipse cx="400" cy="325" rx="35" ry="22" fill="#d9af84"/>:<path d="M386 326q14 7 28 0" stroke="#704738" strokeWidth="4" fill="none"/>}
    <path d="M350 350l-48 54m148-54l48 54" stroke={deity.color} strokeWidth="21" strokeLinecap="round"/>
    {deity.id==='krishna'&&<><path d="M327 339l153-25" stroke="#d5ac57" strokeWidth="8"/><ellipse cx="422" cy="155" rx="16" ry="33" fill="#49806e"/><ellipse cx="422" cy="155" rx="7" ry="12" fill="#426a92"/></>}
    {deity.id==='ram'&&<><path d="M285 255q-80 115 0 230z" stroke="#c79b50" strokeWidth="7" fill="none"/><path d="M510 280v210m-8-200l8-15 8 15" stroke="#c79b50" strokeWidth="6" fill="none"/></>}
    {hanuman&&<><path d="M500 300v200" stroke="#c79b50" strokeWidth="8"/><circle cx="500" cy="310" r="27" fill="#c79b50"/><path d="M350 470q-100 0-65-160" stroke={deity.color} strokeWidth="12" fill="none"/></>}
    {deity.id==='vishnu'&&<><circle cx="510" cy="270" r="25" fill="none" stroke="#c79b50" strokeWidth="8"/><ellipse cx="290" cy="270" rx="15" ry="27" fill="#e7d8b7"/></>}
    {deity.id==='durga'&&<><path d="M345 340l-70-60m70 80l-80-10m190-10l70-60m-70 80l80-10" stroke={deity.color} strokeWidth="16" strokeLinecap="round"/><path d="M535 240v250m-20-250v25q20 25 40 0v-25m-20-5v40" stroke="#c79b50" strokeWidth="7" fill="none"/></>}
    {deity.id==='lakshmi'&&[-1,1].map(side=><path key={side} d={`M${400+side*115} 415q-40-50 0-70q40 20 0 70m0-20q-45-20-40-40q30 0 40 40m0 0q45-20 40-40q-30 0-40 40`} fill="#c17f89"/>)}
  </svg>;
}
