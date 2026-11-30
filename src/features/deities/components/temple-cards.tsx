import Image from 'next/image';
import {shrines,deityIds,shrinePath,type Locale} from '@/content/site-content';
import type {DeityId} from '@/features/deities/domain/deities';

export function TempleCards({locale='en',ids=deityIds}:{locale?:Locale;ids?:readonly string[]}){return <div className="temple-cards">{ids.map(value=>{const id=value as DeityId,s=shrines[id];return <a key={id} href={shrinePath(id,locale)} data-deity={id} className="temple-card"><Image src={`/previews/${id}.webp`} alt={locale==='hi'?`${s.name.hi} के 3D मंदिर का पूर्वावलोकन`:`Preview of the ${s.name.en} 3D shrine`} width={600} height={315} sizes="(max-width: 650px) 100vw, (max-width:1000px) 50vw, 25vw"/><div><h3>{s.name[locale]}</h3><p>{s.description[locale]}</p><span>{locale==='hi'?'मंदिर देखें':'Visit shrine'} →</span></div></a>;})}</div>;}
