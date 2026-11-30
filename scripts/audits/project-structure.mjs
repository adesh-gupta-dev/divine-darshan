import {readdir,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const root=process.cwd(),excluded=new Set(['node_modules','.git','.tmp','reports','playwright-report']);
let files=0,directories=0;
async function tree(directory,prefix=''){
 const entries=(await readdir(path.join(root,directory),{withFileTypes:true})).filter(entry=>!excluded.has(entry.name)&&!entry.name.startsWith('.next')&&!entry.name.startsWith('test-results')&&!entry.name.endsWith('.tsbuildinfo')).sort((a,b)=>Number(b.isDirectory())-Number(a.isDirectory())||a.name.localeCompare(b.name));
 let output='';
 for(let index=0;index<entries.length;index++){
  const entry=entries[index],last=index===entries.length-1;
  output+=prefix+(last?'`-- ':'|-- ')+entry.name+(entry.isDirectory()?'/':'')+(entry.name==='.env'?' [local; ignored]':'')+'\n';
  if(entry.isDirectory()){directories++;output+=await tree(path.join(directory,entry.name),prefix+(last?'    ':'|   '));}else files++;
 }
 return output;
}
await mkdir('docs',{recursive:true});
const output='divine-darshan/\n'+await tree('');
await writeFile('docs/PROJECT-STRUCTURE.txt',output);
await writeFile('docs/FULL-FILE-STRUCTURE.txt',output);
console.log(`Generated clean project structure: ${files} files, ${directories} directories. Dependencies, caches, temporary files and generated reports are excluded.`);
