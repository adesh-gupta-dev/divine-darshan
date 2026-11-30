'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {localized,type Locale} from '@/content/site-content';
import {publicEvent} from '@/integrations/analytics/events';

export function LanguageLink({locale,path}:{locale:Locale;path:string}){const next=locale==='en'?'hi':'en';return <a className="language-link" href={localized(path,next)} hrefLang={next} lang={next} onClick={()=>{try{localStorage.setItem('dd-language-v1',next);}catch{}publicEvent('language_change',{language:next});}}>{locale==='hi'?'English':'हिन्दी'}</a>;}
export function DocumentLanguage(){const path=usePathname();useEffect(()=>{document.documentElement.lang=path==='/hi'||path.startsWith('/hi/')?'hi':'en';},[path]);return null;}
