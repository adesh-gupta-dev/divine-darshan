import {test,expect} from '@playwright/test';

test('production APIs preserve local defaults, invalid-input responses and development-only exclusions',async({request})=>{
 test.skip(process.env.E2E_PRODUCTION!=='true','Production-only contracts are checked by the production configuration.');
 const health=await request.get('/api/health');expect(health.status()).toBe(200);expect(await health.json()).toEqual({status:'ok',version:'0.1.0',databaseConfigured:false});
 const progress=await request.get('/api/progress');expect(await progress.json()).toEqual({storage:'local'});expect(progress.headers()['set-cookie']).toBeUndefined();
 const audio=await request.get('/api/audio?deity=shiva');expect(await audio.json()).toEqual({mantra:false,aarti:false,cues:[]});expect((await request.get('/api/audio?deity=unknown')).status()).toBe(400);
 for(const path of ['/model-review','/api/murti-preview?deity=ganesh','/api/analytics-frame'])expect((await request.get(path)).status()).toBe(404);
 for(const path of ['/api/metrics','/api/diagnostics']){const response=await request.post(path,{data:{}});expect(response.status()).toBe(404);expect(await response.json()).toEqual({enabled:false});}
 const feedback=await request.post('/api/feedback',{data:{}});expect(feedback.status()).toBe(503);expect(await feedback.json()).toEqual({enabled:false});
 const origin={Origin:'http://localhost:3000'};
 const noOptIn=await request.put('/api/progress',{headers:origin,data:{step:0,completed:false}});expect(noOptIn.status()).toBe(403);expect(await noOptIn.json()).toEqual({error:'Server storage requires opt-in'});
 for(const value of [{step:7,completed:false},{step:1,completed:true},{step:0,completed:false,prayer:'PRIVATE'}]){const response=await request.put('/api/progress',{headers:{...origin,'X-DD-Progress':'enabled'},data:value});expect(response.status()).toBe(400);expect(await response.json()).toEqual({error:'Invalid progress'});}
 const saved=await request.put('/api/progress',{headers:{...origin,'X-DD-Progress':'enabled'},data:{step:0,completed:false}});expect(await saved.json()).toEqual({storage:'local'});expect(saved.headers()['set-cookie']).toBeUndefined();
 const deleted=await request.delete('/api/progress',{headers:origin});expect(deleted.status()).toBe(200);expect(await deleted.json()).toEqual({deleted:true});expect(deleted.headers()['set-cookie']).toContain('Max-Age=0');
});
