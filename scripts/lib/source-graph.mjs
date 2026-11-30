import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const extensions=['','.ts','.tsx','.json','.css','/index.ts','/index.tsx'];
export function sourceGraph(root=process.cwd()){
 const directory=path.join(root,'src'),nodes=new Map(),unresolved=[];
 function walk(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,entry.name);if(entry.isDirectory())walk(file);else if(/\.(ts|tsx|json|css)$/.test(file)){const name=path.relative(root,file).replaceAll('\\','/'),text=fs.readFileSync(file,'utf8');nodes.set(name,{file:name,text,client:false,guarded:false,imports:[]});}}}
 walk(directory);
 for(const node of nodes.values()){
  if(!/\.tsx?$/.test(node.file))continue;
  const syntax=ts.createSourceFile(node.file,node.text,ts.ScriptTarget.Latest,true,node.file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  node.client=syntax.statements.some(statement=>ts.isExpressionStatement(statement)&&ts.isStringLiteral(statement.expression)&&statement.expression.text==='use client');
  function add(specifier,typeOnly=false){
   if(specifier==='server-only'){node.guarded=true;return;}
   let target=null;
   if(specifier.startsWith('@/'))target='src/'+specifier.slice(2);
   else if(specifier.startsWith('.'))target=path.posix.normalize(path.posix.join(path.posix.dirname(node.file),specifier));
   if(target){const found=extensions.map(extension=>target+extension).find(candidate=>nodes.has(candidate));if(found)node.imports.push({target:found,typeOnly,specifier});else unresolved.push({file:node.file,specifier});}
   else node.imports.push({target:null,typeOnly,specifier});
  }
  for(const statement of syntax.statements){
   if(ts.isImportDeclaration(statement)){
    const clause=statement.importClause,bindings=clause?.namedBindings;
    const typeOnly=!!clause?.isTypeOnly||!!(clause&&!clause.name&&bindings&&ts.isNamedImports(bindings)&&bindings.elements.length&&bindings.elements.every(element=>element.isTypeOnly));
    add(statement.moduleSpecifier.text,typeOnly);
   }
   if(ts.isExportDeclaration(statement)&&statement.moduleSpecifier)add(statement.moduleSpecifier.text,statement.isTypeOnly);
  }
  function visit(element){if(ts.isCallExpression(element)&&element.expression.kind===ts.SyntaxKind.ImportKeyword&&ts.isStringLiteral(element.arguments[0]))add(element.arguments[0].text);ts.forEachChild(element,visit);}
  ts.forEachChild(syntax,visit);
 }
 return {nodes,unresolved};
}

export function findCycles(nodes,runtimeOnly=false){
 const done=new Set(),active=new Set(),stack=[],cycles=[];
 function visit(name){if(active.has(name)){cycles.push([...stack.slice(stack.indexOf(name)),name]);return;}if(done.has(name))return;active.add(name);stack.push(name);for(const edge of nodes.get(name)?.imports??[])if(edge.target&&(!runtimeOnly||!edge.typeOnly))visit(edge.target);stack.pop();active.delete(name);done.add(name);}
 for(const name of nodes.keys())visit(name);
 return cycles;
}

export function boundaryViolations(nodes){
 const violations=[],visited=new Set();
 function visit(name,chain){if(visited.has(name))return;visited.add(name);const node=nodes.get(name);if(!node)return;
  const privatePath=name.startsWith('src/server/')||/^src\/config\/(server|environment|validation)\.ts$/.test(name)||name.includes('/integrations/')&&name.includes('/server/');
  if(node.guarded||privatePath){violations.push({reason:'Server module reachable from client',chain:[...chain,name]});return;}
  for(const edge of node.imports){if(edge.typeOnly)continue;if(edge.specifier.startsWith('node:'))violations.push({reason:'Node built-in reachable from client',chain:[...chain,name,edge.specifier]});if(edge.target)visit(edge.target,[...chain,name]);}
 }
 for(const node of nodes.values())if(node.client)visit(node.file,[]);
 for(const node of nodes.values())for(const edge of node.imports)if(edge.target&&edge.target.startsWith('src/app/')&&!node.file.startsWith('src/app/'))violations.push({reason:'Feature/infrastructure depends on routing',chain:[node.file,edge.target]});
 return violations;
}
