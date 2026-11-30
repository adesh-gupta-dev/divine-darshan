import {sourceGraph,findCycles,boundaryViolations} from '../lib/source-graph.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const {nodes,unresolved}=sourceGraph(),cycles=findCycles(nodes),violations=boundaryViolations(nodes);
const preservation={checked:0,unchanged:0,documentationReferencesUpdated:[],localConfigurationChanged:[],changed:[]};
try{
 const original=JSON.parse(await readFile('.tmp/architecture/preserved-hashes.json','utf8'));
 for(const[file,hash]of Object.entries(original)){
  preservation.checked++;
  try{
   const bytes=await readFile(file),current=createHash('sha256').update(bytes).digest('hex');
   if(current===hash)preservation.unchanged++;
   else if(file==='.env')preservation.localConfigurationChanged.push(file);
   else if(['assets/murtis/README.md','assets/rituals/README.md'].includes(file)){
    const before=await readFile('.tmp/architecture/asset-documentation/'+file,'utf8'),mapping=JSON.parse(await readFile('.tmp/architecture/migration-map.json','utf8'));
    let expected=before;for(const[old,target]of Object.entries(mapping))expected=expected.replaceAll(old,target);
    if(expected.replaceAll('\r\n','\n')===bytes.toString('utf8').replaceAll('\r\n','\n'))preservation.documentationReferencesUpdated.push(file);else preservation.changed.push(file);
   }else preservation.changed.push(file);
  }catch{preservation.changed.push(file);}
 }
}catch(error){if(error.code!=='ENOENT')throw error;}
const report={modules:nodes.size,unresolvedImports:unresolved,circularDependencies:cycles,clientServerViolations:violations,preservation};
await mkdir('reports',{recursive:true});await writeFile('reports/architecture-audit.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
if(unresolved.length||cycles.length||violations.length||preservation.changed.length)process.exitCode=1;
