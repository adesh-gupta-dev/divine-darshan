import type {MetadataRoute} from 'next';
import {publicPaths} from '@/content/public-routes';
import {absolute} from '@/seo/metadata';
import {localized} from '@/content/site-content';

export default function sitemap():MetadataRoute.Sitemap{return publicPaths.filter(p=>p!='/preferences').flatMap(path=>(['en','hi'] as const).map(locale=>({url:absolute(localized(path,locale)),alternates:{languages:{en:absolute(path),hi:absolute(localized(path,'hi'))}}})));}
