import 'server-only';
import type {Metadata} from 'next';
import {siteConfig} from '@/config/server';
import {localized,type Locale} from '@/content/site-content';

export const absolute=(path:string)=>new URL(path,siteConfig.origin).href;
export function pageMetadata(path:string,title:string,description:string,locale:Locale='en',image='/og/home.jpg'):Metadata{
 const url=localized(path,locale);
 return {metadataBase:new URL(siteConfig.origin),title:{absolute:`${title} | Divine Darshan`},description,
  alternates:{canonical:absolute(url),languages:{en:absolute(path),hi:absolute(localized(path,'hi')),'x-default':absolute(path)}},
  robots:{index:siteConfig.indexable,follow:true},
  openGraph:{type:'website',siteName:'Divine Darshan',locale:locale==='hi'?'hi_IN':'en_IN',alternateLocale:locale==='hi'?'en_IN':'hi_IN',url:absolute(url),title,description,images:[{url:absolute(image),width:1200,height:630,alt:title}]},
  twitter:{card:'summary_large_image',title,description,images:[absolute(image)]},
 };
}

export function breadcrumbs(items:{name:string;path:string}[]){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:absolute(item.path)}))};}
export function websiteSchema(){return {'@context':'https://schema.org','@graph':[
 {'@type':'WebSite','@id':absolute('/#website'),url:absolute('/'),name:'Divine Darshan',inLanguage:['en','hi']},
 {'@type':'WebApplication','@id':absolute('/#application'),url:absolute('/'),name:'Divine Darshan',applicationCategory:'LifestyleApplication',operatingSystem:'Web browser with optional WebGL 2',description:'An educational devotional web application with eight virtual Hindu shrines and accessible pooja guidance.',isAccessibleForFree:true},
 ...(siteConfig.operator?[{'@type':'Organization','@id':absolute('/#organization'),name:siteConfig.operator,url:absolute('/'),...(siteConfig.contact?{email:siteConfig.contact}:{})}]:[]),
 ]};}
