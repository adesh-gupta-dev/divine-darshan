import {NextResponse,type NextRequest} from 'next/server';
import {securityHeaders} from '@/server/security/headers';
import {siteConfig} from '@/config/server';

export function middleware(request:NextRequest){
 const url=request.nextUrl,production=process.env.NODE_ENV==='production',canonical=new URL(siteConfig.origin);
 const legacy=url.searchParams.get('deity');if(url.pathname==='/'&&legacy&&['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram'].includes(legacy))return NextResponse.redirect(new URL(`/temple/${legacy}?enter=1`,url),308);
 if(production&&siteConfig.https&&url.hostname===canonical.hostname&&url.protocol!=='https:'&&request.headers.get('x-forwarded-proto')!=='https'){const target=url.clone();target.protocol='https:';target.port='';return NextResponse.redirect(target,308);}
 const response=NextResponse.next();for(const [name,value] of Object.entries(securityHeaders(url.pathname,production)))response.headers.set(name,value);
 if(url.pathname==='/api/analytics-frame'){
  response.headers.delete('Content-Security-Policy');response.headers.set('X-Frame-Options','SAMEORIGIN');
 }
 if(production&&url.hostname===canonical.hostname&&url.protocol==='https:')response.headers.set('Strict-Transport-Security','max-age=31536000');
 if(url.pathname.startsWith('/api/')||url.pathname==='/model-review'||url.pathname.startsWith('/_integrations/')||url.pathname.endsWith('/preferences')||url.searchParams.has('enter'))response.headers.set('X-Robots-Tag','noindex, nofollow');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|previews/|og/|models/|textures/|icons/|favicon.ico|icon.svg).*)']};
