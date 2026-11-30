import {registerHooks} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const sourceRoot=new URL('../../src/',import.meta.url);
// Match the Next bundler's source alias, extensionless TS imports and JSON
// modules in Node 24's native TypeScript runner. No production loader is changed.
registerHooks({
 resolve(specifier,context,next){
  if(specifier==='server-only'){if(!process.execArgv.includes('--conditions=react-server'))throw Error('Server-only module imported outside server test condition');return next('next/dist/compiled/server-only/empty.js',context);}
  const resolved=specifier.startsWith('@/')?new URL(specifier.slice(2),sourceRoot).href:specifier;
  try{return next(resolved,context);}catch(error){
   if((resolved.startsWith('.')||resolved.startsWith('file:'))&&!/\.[a-z]+$/i.test(resolved)){
    for(const extension of ['.ts','.tsx','.json']){
     const candidate=resolved+extension;
     const url=new URL(candidate,context.parentURL??import.meta.url);
     if(existsSync(fileURLToPath(url)))return next(candidate,context);
    }
   }
   throw error;
  }
 },
 load(url,context,next){
  if(url.startsWith(sourceRoot.href)&&url.endsWith('.json'))return {format:'module',source:'export default '+readFileSync(new URL(url),'utf8'),shortCircuit:true};
  return next(url,context);
 },
});
