import {test} from 'node:test';
import assert from 'node:assert/strict';
const {parseConsent,emptyConsent}=await import('../src/features/privacy/lib/consent.ts');
const {analyticsEligible,recordingEligible,safeAnalyticsEvent}=await import('../src/integrations/analytics/events.ts');
const {validateEnvironment}=await import('../src/config/validation.ts');
const {shrines,deityIds,localized}=await import('../src/content/site-content.ts');
const {pageMetadata}=await import('../src/seo/metadata.ts');
const {jsonLd}=await import('../src/seo/json-ld.ts');
const {parseMetric}=await import('../src/integrations/monitoring/metrics.ts');
const {boundedJson,allowRequest}=await import('../src/server/security/request-security.ts');
const {parseRitualState,initialRitualState}=await import('../src/features/pooja/domain/ritual-state.ts');
test('consent defaults to denial, expires, rejects malformed state and contains no identifier',()=>{
 const c=emptyConsent();assert.equal(c.analytics,false);assert.equal(c.recording,false);assert.equal(c.diagnostics,false);assert.deepEqual(Object.keys(c).sort(),['analytics','diagnostics','recording','updatedAt','version']);
 assert.equal(parseConsent('invalid'),null);assert.equal(parseConsent(JSON.stringify({...c,updatedAt:1})),null);assert.equal(parseConsent(JSON.stringify({...c,recording:'yes'})),null);assert.equal(parseConsent(JSON.stringify({...c,updatedAt:Date.now()+600000})),null);
 assert.deepEqual(parseConsent(JSON.stringify({...c,analytics:true,prayer:'PRIVATE'})),{...c,analytics:true});
});
test('all shrine, ritual, devotional and parameterized routes are excluded from third-party analytics',()=>{
 for(const path of ['/','/hi','/daily-darshan','/festivals','/guides/virtual-pooja',...deityIds.flatMap(id=>['/temple/'+id,'/hi/temple/'+id])])assert.equal(analyticsEligible(path),false,path);
 assert.equal(analyticsEligible('/about','?deity=PRIVATE'),false);assert.equal(analyticsEligible('/help','','#PRIVATE'),false);assert.equal(analyticsEligible('/privacy'),true);assert.equal(analyticsEligible('/hi/about'),true);
 assert.equal(recordingEligible('/contact'),false);assert.equal(recordingEligible('/preferences'),false);assert.equal(recordingEligible('/about'),true);
});
test('analytics reconstruction strips names, prayer text, raw errors, user IDs and shrine URLs',()=>{
 const result=safeAnalyticsEvent('share','/about',{name:'PRIVATE NAME',email:'PRIVATE EMAIL',prayer:'PRIVATE PRAYER',deity:'PRIVATE GOD',url:'/temple/PRIVATE',page_location:'/temple/PRIVATE',page_title:'PRIVATE',method:'copy',language:'hi'});
 assert.ok(result);assert.ok(!JSON.stringify(result).includes('PRIVATE'));assert.equal(result.parameters.page_location,'/about');assert.equal(result.parameters.page_referrer,'');assert.equal(result.parameters.method,'copy');assert.equal(safeAnalyticsEvent('ritual_completed','/about'),null);assert.equal(safeAnalyticsEvent('page_view','/temple/shiva'),null);
});
test('every shrine has unique metadata, canonical and reciprocal language alternates',()=>{
 const titles=new Set(),descriptions=new Set();for(const id of deityIds)for(const locale of ['en','hi']){const s=shrines[id],m=pageMetadata('/temple/'+id,s.title[locale],s.description[locale],locale,'/og/'+id+'.jpg');titles.add(m.title.absolute);descriptions.add(m.description);assert.ok(m.alternates.canonical.endsWith(localized('/temple/'+id,locale)));assert.equal(m.openGraph.images[0].width,1200);assert.equal(m.openGraph.images[0].height,630);assert.ok(m.alternates.languages.en);assert.ok(m.alternates.languages.hi);}assert.equal(titles.size,16);assert.equal(descriptions.size,16);
});
test('structured data serialization cannot terminate its script element',()=>{const raw={text:'</script><script>alert(1)</script>\u2028'};const encoded=jsonLd(raw);assert.equal(encoded.includes('<'),false);assert.deepEqual(JSON.parse(encoded),raw);});
test('metrics retain only daily histogram fields and reject extra private data',()=>{
 assert.deepEqual(parseMetric({metric:'LCP',value:1200,category:'experience'}),{metric:'LCP',category:'experience',bucket:'good'});assert.equal(parseMetric({metric:'LCP',value:1200,category:'experience',deity:'shiva'}),null);assert.equal(parseMetric({metric:'INP',value:Infinity,category:'information'}),null);assert.equal(parseMetric({metric:'INP',value:-1,category:'information'}),null);assert.equal(parseMetric({metric:'private_ritual',value:1,category:'experience'}),null);
});
test('environment validation allows missing optional services but rejects unsafe formats without echoing values',()=>{
 assert.deepEqual(validateEnvironment({}),[]);
 for(const mode of ['off','ga4','gtm'])assert.deepEqual(validateEnvironment({SITE_URL:'https://darshan.adeshgupta.site',NEXT_PUBLIC_ANALYTICS_MODE:mode,DATABASE_URL:''}),[]);
 assert.ok(validateEnvironment({NEXT_PUBLIC_ANALYTICS_MODE:'htm'}).some(error=>error.includes('gtm (Google Tag Manager)')));
 for(const input of [{SITE_URL:'https://user:PRIVATE@example.com'},{SITE_URL:'http://example.com'},{NEXT_PUBLIC_ANALYTICS_MODE:'PRIVATE'},{SENTRY_DSN:'PRIVATE'},{FEEDBACK_WEBHOOK_URL:'http://127.0.0.1'}]){const errors=validateEnvironment(input);assert.ok(errors.length);assert.ok(!errors.join().includes('PRIVATE'));}
});
test('request bodies are bounded even without a content-length header and rate buckets are finite',async()=>{
 assert.deepEqual(await boundedJson(new Request('http://localhost/api/test',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"ok":true}'}),20),{ok:true});
 await assert.rejects(()=>boundedJson(new Request('http://localhost/api/test',{method:'POST',headers:{'Content-Type':'application/json'},body:'x'.repeat(100)}),10),/too_large/);
 assert.equal(allowRequest('test-limit',2,1000),true);assert.equal(allowRequest('test-limit',2,1001),true);assert.equal(allowRequest('test-limit',2,1002),false);assert.equal(allowRequest('test-limit',2,62000),true);
});
test('locally restored ritual state rejects corruption and resets continuous interactions',()=>{
 assert.equal(parseRitualState({prayer:'PRIVATE'}),null);const state=parseRitualState({...initialRitualState,pouring:true,aarti:true,unknown:'PRIVATE'});assert.equal(state.pouring,false);assert.equal(state.aarti,false);assert.ok(!JSON.stringify(state).includes('PRIVATE'));
});
