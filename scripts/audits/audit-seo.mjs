import {mkdir,writeFile} from 'node:fs/promises';
const origin=process.argv[2]??'http://localhost:3000',canonicalOrigin='https://darshan.adeshgupta.site';
const paths=['/','/temple','/guides','/about','/help','/privacy','/terms','/cookies','/contact','/festivals','/daily-darshan',...['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram'].map(id=>'/temple/'+id),...['virtual-pooja','pooja-samagri','mantra-and-aarti'].map(slug=>'/guides/'+slug)];
const all=[...paths,...paths.map(path=>'/hi'+(path==='/'?'':path))],results=[],titles=new Set(),descriptions=new Set();
for(const path of all){
 const response=await fetch(origin+path),html=await response.text(),errors=[];
 const title=html.match(/<title>([\s\S]*?)<\/title>/)?.[1],description=html.match(/<meta name="description" content="([^"]*)"/)?.[1],canonical=html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
 if(response.status!==200)errors.push('http_status');if(!title||titles.has(title))errors.push('missing_or_duplicate_title');if(!description||descriptions.has(description))errors.push('missing_or_duplicate_description');if(title)titles.add(title);if(description)descriptions.add(description);
 if(!canonical||new URL(canonical).href!==new URL(canonicalOrigin+path).href)errors.push('canonical');if((html.match(/<h1(?:\s|>)/g)??[]).length!==1)errors.push('heading_hierarchy');
 for(const property of ['og:title','og:description','og:url','og:image'])if(!html.includes(`property="${property}"`))errors.push(property);if(!html.includes('name="twitter:card"'))errors.push('twitter');
 for(const language of ['en','hi','x-default'])if(!html.includes(`hrefLang="${language}"`)&&!html.includes(`hreflang="${language}"`))errors.push('hreflang:'+language);
 const schemas=[];for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){try{const value=JSON.parse(match[1]);schemas.push(value['@type']??'Graph');if(!value['@context'])errors.push('schema_context');}catch{errors.push('invalid_json_ld');}}
 if(!schemas.length)errors.push('missing_structured_data');if(/<meta name="keywords"/i.test(html))errors.push('meta_keywords');
 for(const match of html.matchAll(/<img\b[^>]*>/g))if(!/alt="[^"]+"/.test(match[0]))errors.push('image_alt');
 results.push({path,status:response.status,title,description,canonical,schemas,errors});
}
const sitemap=await (await fetch(origin+'/sitemap.xml')).text(),locations=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const unknown=await fetch(origin+'/not-a-real-public-page'),robots=await (await fetch(origin+'/robots.txt')).text(),manifest=await (await fetch(origin+'/manifest.webmanifest')).json();
const summary={pagesChecked:results.length,validPages:results.filter(r=>!r.errors.length).length,missingCanonicals:results.filter(r=>r.errors.includes('canonical')).length,duplicateTitles:results.filter(r=>r.errors.includes('missing_or_duplicate_title')).length,sitemapURLs:locations.length,sitemapValid:locations.length===all.length&&locations.every(u=>u.startsWith(canonicalOrigin)),custom404Status:unknown.status,stagingIndexingDisabled:robots.includes('Disallow: /'),manifestValid:manifest.icons?.length===2&&manifest.display==='standalone',failures:results.filter(r=>r.errors.length)};
await mkdir('reports',{recursive:true});await writeFile('reports/seo-audit.json',JSON.stringify({summary,pages:results},null,2)+'\n');console.log(JSON.stringify(summary,null,2));if(summary.validPages!==summary.pagesChecked||!summary.sitemapValid||unknown.status!==404||!summary.manifestValid)process.exitCode=1;
