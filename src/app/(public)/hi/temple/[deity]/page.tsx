import {notFound} from 'next/navigation';
import {ShrinePage} from '@/features/darshan/pages/shrine-page';
import {deityIds} from '@/content/site-content';
import {isDeityId} from '@/content/public-routes';
import {shrineMetadata} from '@/seo/public-page-metadata';

type Props={params:Promise<{deity:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return deityIds.map(deity=>({deity}));}
export async function generateMetadata({params}:Props){const {deity}=await params;if(!isDeityId(deity))notFound();return shrineMetadata(deity,'hi');}
export default async function Page({params}:Props){const {deity}=await params;if(!isDeityId(deity))notFound();return <ShrinePage id={deity} locale="hi"/>}
