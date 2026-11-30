import {HomePage} from '@/features/darshan/pages/home-page';
import {homeMetadata} from '@/seo/public-page-metadata';

export const metadata=homeMetadata('hi');
export default function Page(){return <HomePage locale="hi"/>}
