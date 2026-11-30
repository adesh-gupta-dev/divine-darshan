import 'server-only';
import {integrations} from '@/config/server';
import {requestConsent} from '@/server/security/consent';
import {analyticsFrameDocument} from '@/integrations/analytics/server/frame-document';

export function GET(request:Request){
 if(!integrations.analytics||!requestConsent(request)?.analytics)return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
 return analyticsFrameDocument(new URL(request.url).origin);
}
