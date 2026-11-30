import {InformationPage} from '@/app/(public)/_pages/information-page';
import {informationMetadata} from '@/seo/public-page-metadata';

export const metadata=informationMetadata('guides','hi');
export default function Page(){return <InformationPage slug="guides" locale="hi"/>}
