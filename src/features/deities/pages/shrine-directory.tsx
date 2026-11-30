import type {Locale} from '@/content/site-content';
import {TempleCards} from '@/features/deities/components/temple-cards';

export function ShrineDirectoryContent({locale='en'}:{locale?:Locale}){const hi=locale==='hi';return <><p>{hi?'प्रत्येक मंदिर में अलग परिचय और आभासी पूजा की उपलब्ध सामग्री जानें।':'Read about each deity, explore available activities and enter the 3D temple when you are ready.'}</p><TempleCards locale={locale}/></>;}
