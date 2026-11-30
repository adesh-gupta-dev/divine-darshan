import {notFound} from 'next/navigation';
import {InformationPage} from '@/app/(public)/_pages/information-page';
import {isInformationSlug,shallowInformationSlugs} from '@/content/public-routes';
import {informationMetadata} from '@/seo/public-page-metadata';

type Props={params:Promise<{information:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return shallowInformationSlugs.map(information=>({information}));}
export async function generateMetadata({params}:Props){const {information}=await params;if(!isInformationSlug(information))notFound();return informationMetadata(information,'en');}
export default async function Page({params}:Props){const {information}=await params;if(!isInformationSlug(information))notFound();return <InformationPage slug={information} locale="en"/>}
