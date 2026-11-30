import 'server-only';
import {pageMetadata} from './metadata';
import {shrines,type Locale} from '@/content/site-content';
import {articles} from '@/content/editorial';
import {infoDescriptions} from '@/content/public-routes';
import {infoTitles} from '@/content/page-titles';
import type {DeityId} from '@/features/deities/domain/deities';

export function homeMetadata(locale:Locale='en'){if(locale==='en')return pageMetadata('/','Eight Hindu Shrines & Interactive Virtual Pooja','Peaceful darshan, English and Hindi guidance, and an immersive 3D pooja experience that loads when you choose to enter.');return pageMetadata('/',locale==='hi'?'आठ हिंदू मंदिर और आभासी पूजा':'Eight Hindu Shrines & Interactive Virtual Pooja',locale==='hi'?'शांत दर्शन, हिंदी और अंग्रेज़ी मार्गदर्शन तथा माँगने पर लोड होने वाला 3D पूजा अनुभव।':'Peaceful darshan, English and Hindi guidance and an immersive 3D pooja experience that loads when you choose to enter.',locale);}
export function shrineMetadata(id:DeityId,locale:Locale='en'){const s=shrines[id];return pageMetadata('/temple/'+id,s.title[locale],s.description[locale],locale,'/og/'+id+'.jpg');}
export function articleMetadata(slug:string,locale:Locale='en'){const article=articles.find(a=>a.slug===slug)!;return pageMetadata('/guides/'+slug,article.title[locale],article.summary[locale],locale);}
export function informationMetadata(slug:string,locale:Locale='en'){const metadata=pageMetadata('/'+slug,infoTitles[slug][locale],infoDescriptions[slug][locale],locale);if(slug==='preferences')metadata.robots={index:false,follow:false};return metadata;}
