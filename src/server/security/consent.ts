import 'server-only';
import {parseConsent} from '@/features/privacy/lib/consent';

/** Read the same consent contract for each optional write/transport endpoint. */
export function requestConsent(request:Request){
 const value=request.headers.get('cookie')?.match(/(?:^|;\s*)dd_consent=([^;]*)/)?.[1];
 try{return parseConsent(decodeURIComponent(value??''));}catch{return null;}
}
