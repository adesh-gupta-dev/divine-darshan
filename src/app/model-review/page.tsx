import {notFound} from 'next/navigation';
import {MurtiReview} from '@/features/deities/components/murti-review';

export default function ModelReview(){if(process.env.NODE_ENV==='production')notFound();return <MurtiReview/>;}
