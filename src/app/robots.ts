import type {MetadataRoute} from 'next';
import {siteConfig} from '@/config/server';

export default function robots():MetadataRoute.Robots{return {rules:siteConfig.indexable?{userAgent:'*',allow:'/',disallow:['/api/','/_integrations/','/model-review']}:{userAgent:'*',disallow:'/'},sitemap:`${siteConfig.origin}/sitemap.xml`,host:siteConfig.origin};}
