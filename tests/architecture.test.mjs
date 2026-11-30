import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sourceGraph,findCycles,boundaryViolations} from '../scripts/lib/source-graph.mjs';
import {readEnvironment} from '../src/config/environment.ts';
import {parseFeedback,feedbackLimits} from '../src/features/feedback/lib/validation.ts';
import {parseProgress} from '../src/server/validation/progress.ts';
import {requestConsent} from '../src/server/security/consent.ts';
import {emptyConsent} from '../src/features/privacy/lib/consent.ts';

test('the application graph has no unresolved imports, cycles or client/server boundary violations',()=>{
 const {nodes,unresolved}=sourceGraph();assert.deepEqual(unresolved,[]);assert.deepEqual(findCycles(nodes),[]);assert.deepEqual(boundaryViolations(nodes),[]);
});
test('the architecture check rejects a guarded module imported by a client and finds an import cycle',()=>{
 const nodes=new Map([['client',{file:'client',text:'',client:true,imports:[{target:'src/server/secret.ts',specifier:'@/server/secret'}]}],['src/server/secret.ts',{file:'src/server/secret.ts',text:'',guarded:true,imports:[{target:'client',specifier:'./client'}]}]]);
 assert.equal(findCycles(nodes).length,1);assert.equal(boundaryViolations(nodes).length,1);
});
test('only the explicit public configuration projection is serializable to a client',()=>{
 const config=readEnvironment({SITE_URL:'https://darshan.adeshgupta.site',DATABASE_URL:'postgresql://user:PRIVATE@localhost/db',SENTRY_DSN:'https://PRIVATE@o1.ingest.sentry.io/1',FEEDBACK_WEBHOOK_URL:'https://example.com/PRIVATE'});
 assert.ok(!JSON.stringify(config.integrations).includes('PRIVATE'));assert.ok(config.privateConfig.databaseUrl.includes('PRIVATE'));
 assert.deepEqual(Object.keys(config.integrations).sort(),['analytics','clarity','clarityId','feedback','gaId','gtmId','metrics','mode','monitoring','serverProgress'].sort());
});
test('shared feedback validation preserves length limits, rejects extra data and strips the honeypot',()=>{
 assert.equal(feedbackLimits.min,10);assert.equal(feedbackLimits.max,1500);
 assert.deepEqual(parseFeedback({category:'interface',message:'  A useful interface report  ',website:''}),{category:'interface',message:'A useful interface report',honeypot:false});
 assert.equal(parseFeedback({category:'interface',message:'A useful interface report',prayer:'PRIVATE'}),null);assert.equal(parseFeedback({category:'wrong',message:'A useful interface report'}),null);assert.equal(parseFeedback({category:'interface',message:'short'}),null);
 assert.equal(parseFeedback({category:'interface',message:'A useful interface report',website:'bot'}).honeypot,true);
});
test('progress validation keeps the existing guide bounds and completion contract',()=>{
 assert.deepEqual(parseProgress({step:0,completed:false}),{step:0,completed:false});assert.deepEqual(parseProgress({step:6,completed:true}),{step:6,completed:true});
 for(const value of [{step:-1,completed:false},{step:7,completed:false},{step:2,completed:true},{step:0,completed:false,private:'PRIVATE'}])assert.equal(parseProgress(value),null);
});
test('optional endpoints share strict, expiring consent-cookie parsing',()=>{
 const consent={...emptyConsent(),analytics:true};const request=new Request('http://localhost/api/test',{headers:{Cookie:'other=1; dd_consent='+encodeURIComponent(JSON.stringify(consent))}});
 assert.deepEqual(requestConsent(request),consent);assert.equal(requestConsent(new Request('http://localhost/api/test',{headers:{Cookie:'dd_consent=%INVALID'}})),null);
});
