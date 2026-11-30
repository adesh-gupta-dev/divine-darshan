// Small project-owned GLB ritual props. No cameras, lighting or environment geometry.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Document} from '@gltf-transform/core';
import {dedup,weld,unweld,tangents,textureCompress,meshopt,prune} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
import * as MikkTSpace from 'three/examples/jsm/libs/mikktspace.module.js';
import sharp from 'sharp';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createIO} from '../models/murti-pipeline.mjs';
await Promise.all([MeshoptEncoder.ready,MikkTSpace.ready]);
const output='public/models/samagri';await mkdir(output,{recursive:true});
const png=async color=>sharp({create:{width:16,height:16,channels:3,background:color}}).png().toBuffer();
const white=await png('#ffffff'),normal=await png({r:128,g:128,b:255});
const brass=await sharp('assets/rituals/jaladhari-brass-source.png').resize(1024,512).png().toBuffer();
const manifest={};let parts=[];
function add(g,style='brass',node='body'){if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));parts.push({g,style,node});}
function ball(p,s,style='brass',node='body',segments=20){const g=new THREE.SphereGeometry(1,segments,12);g.scale(...s);g.translate(...p);add(g,style,node);}
function ring(p,r,t=.006,style='brass',node='body'){const g=new THREE.TorusGeometry(r,t,6,40);g.rotateX(Math.PI/2);g.translate(...p);add(g,style,node);}
function lathe(profile,style='brass',node='body',segments=48){const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments);add(g,style,node);return g;}
function rod(a,b,r,style='brass',node='body'){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),g=new THREE.CylinderGeometry(r,r,v.length(),8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()));g.translate(...new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5).toArray());add(g,style,node);}
function plate(radius=.25){lathe([[0,.004],[radius*.72,.004],[radius*.94,.018],[radius,.035],[radius*.98,.047],[radius*.89,.040],[radius*.75,.026],[0,.026]]);ring([0,.043,0],radius*.97,.005);}
function lamp(p=[0,0,0],scale=1){
 const start=parts.length;lathe([[0,0],[.07,0],[.14,.025],[.16,.065],[.15,.082],[.13,.075],[.105,.038],[0,.031]]);
 const oil=new THREE.CylinderGeometry(.112,.112,.006,32);oil.translate(0,.05,0);add(oil,'oil');rod([.10,.055,0],[.174,.098,0],.009,'wick');
 for(let i=start;i<parts.length;i++){parts[i].g.scale(scale,scale,scale);parts[i].g.translate(...p);}
}
function colorGeometry(g,color){const c=new THREE.Color(color),colors=new Float32Array(g.attributes.position.count*3);for(let i=0;i<g.attributes.position.count;i++)c.toArray(colors,i*3);g.setAttribute('color',new THREE.BufferAttribute(colors,3));return g;}
async function save(id,extra={}){
 const doc=new Document(),buffer=doc.createBuffer(),scene=doc.createScene(),materials=new Map(),groups=new Map();
 const styles={brass:['#c49a51',.82,.35],ornate:['#ffffff',.82,.35],thread:['#ad2016',0,.9],bead:['#643316',0,.9],paste:['#c99850',0,.95],oil:['#3b2510',.1,.24],wick:['#d5c29e',0,1],prasad:['#c99531',0,.9],paint:['#ffffff',0,.8]};
 for(const part of parts){const key=part.node+':'+part.style;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(part.g);}
 for(const [key,geometries] of groups){
  const [nodeName,style]=key.split(':');let material=materials.get(style);
  if(!material){const [color,metal,rough]=styles[style],packed=await png({r:235,g:Math.round(rough*255),b:Math.round(metal*255)}),tex=(name,image)=>doc.createTexture(name).setMimeType('image/png').setImage(image);
   const orm=tex(style+'_ORM',packed);material=doc.createMaterial(style).setBaseColorFactor([...new THREE.Color(color).toArray(),1]).setBaseColorTexture(tex(style+'_base',style==='ornate'?brass:white)).setNormalTexture(tex(style+'_normal',normal)).setMetallicRoughnessTexture(orm).setOcclusionTexture(orm).setMetallicFactor(1).setRoughnessFactor(1);materials.set(style,material);
  }
  const g=mergeGeometries(geometries,false);if(!g)throw new Error('Incompatible prop geometry: '+key);
  const acc=(name,array,type)=>doc.createAccessor(name).setArray(array).setType(type).setBuffer(buffer),primitive=doc.createPrimitive().setAttribute('POSITION',acc(key+'_positions',g.attributes.position.array,'VEC3')).setAttribute('NORMAL',acc(key+'_normals',g.attributes.normal.array,'VEC3')).setAttribute('TEXCOORD_0',acc(key+'_uv',g.attributes.uv.array,'VEC2')).setIndices(acc(key+'_indices',g.index.array,'SCALAR')).setMaterial(material);
  if(g.attributes.color)primitive.setAttribute('COLOR_0',acc(key+'_colors',g.attributes.color.array,'VEC3'));
  const node=doc.createNode(nodeName).setMesh(doc.createMesh(nodeName).addPrimitive(primitive));
  if(nodeName==='clapper'){
   const p=primitive.getAttribute('POSITION'),v=[];for(let i=0;i<p.getCount();i++){p.getElement(i,v);v[1]-=.28;p.setElement(i,v);}node.setTranslation([0,.28,0]);
  }
  scene.addChild(node);g.dispose();
 }
 await doc.transform(dedup(),weld(),unweld(),tangents({generateTangents:MikkTSpace.generateTangents}),weld(),prune({keepAttributes:true,keepSolidTextures:true}),textureCompress({encoder:sharp,targetFormat:'webp',quality:86,slots:/baseColorTexture/}),textureCompress({encoder:sharp,targetFormat:'webp',lossless:true,slots:/^(?!baseColorTexture).*$/}),meshopt({encoder:MeshoptEncoder,level:'high'}));
 const bytes=await createIO().writeBinary(doc);await writeFile(`${output}/${id}.glb`,bytes);
 const box=new THREE.Box3();for(const {g} of parts){g.computeBoundingBox();box.union(g.boundingBox);g.dispose();}
 const height=box.max.y-box.min.y,triangles=doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
 manifest[id]={url:`/models/samagri/${id}.glb`,height,radius:Math.max(box.max.x-box.min.x,box.max.z-box.min.z)/2,triangles,bytes:bytes.length,...extra};parts=[];console.log(`${id}: ${triangles} triangles, ${bytes.length} bytes`);
}
const kalashProfile=[[.018,0],[.045,.02],[.05,.06],[.12,.09],[.18,.13],[.30,.19],[.39,.28],[.43,.39],[.42,.50],[.35,.62],[.29,.69],[.29,.77],[.36,.82],[.37,.84],[.335,.84],[.325,.81],[.265,.77],[.265,.69],[.325,.60],[.395,.49],[.40,.39],[.36,.29],[.28,.21],[.16,.15],[.085,.10],[.018,.04],[.018,0]];
const pot=lathe(kalashProfile,'ornate');for(let i=0;i<pot.attributes.uv.count;i++)pot.attributes.uv.setY(i,1-pot.attributes.position.getY(i)/.84);pot.rotateY(Math.PI);
ring([0,.682,0],.302,.011,'thread');ring([0,.699,0],.302,.009,'thread');ball([.22,.68,.235],[.025,.022,.018],'thread');rod([.22,.67,.235],[.24,.47,.36],.008,'thread');ball([.24,.43,.36],[.035,.048,.035],'bead');for(let i=0;i<7;i++)rod([.24,.38,.36],[.24+(i-3)*.005,.24,.365],.003,'thread');
await save('kalash',{scale:.5,mouth:[-.37,.84,0]});
lathe([[0,0],[.09,0],[.14,.045],[.15,.085],[.14,.105],[.125,.097],[.11,.05],[0,.04]]);const paste=new THREE.CylinderGeometry(.122,.122,.008,40);paste.translate(0,.079,0);add(paste,'paste','paste');await save('chandan-bowl');
plate(.24);await save('bilva-plate');
lathe([[0,0],[.16,0],[.235,.045],[.27,.11],[.26,.13],[.25,.12],[.21,.055],[0,.034]]);ring([0,.124,0],.26,.007);await save('flower-basket');
lamp();await save('diya',{flames:[[.174,.113,0]]});
plate(.29);const flames=[];for(const [x,z] of [[-.11,-.035],[.11,-.035],[0,.12]]){lamp([x,.047,z],.43);flames.push([x+.174*.43,.047+.113*.43,z]);}await save('aarti-thali',{flames});
lathe([[.18,0],[.18,.018],[.15,.035],[.13,.14],[.09,.26],[.055,.32],[.032,.34],[0,.35],[0,.326],[.039,.30],[.072,.25],[.11,.135],[.13,.035],[.165,.018],[.165,0],[.18,0]]);const loop=new THREE.TorusGeometry(.026,.007,6,20);loop.translate(0,.38,0);add(loop);rod([0,.28,0],[0,.08,0],.007,'brass','clapper');ball([0,.065,0],[.027,.033,.027],'brass','clapper');await save('bell');
plate(.26);await save('prasad-plate');
for(let i=0;i<8;i++){const a=i*Math.PI/4,g=new THREE.SphereGeometry(1,14,10);g.scale(.023,.009,.049);g.translate(0,.012,.033);g.rotateY(a);add(colorGeometry(g,i%2?'#d95e61':'#d88743'),'paint');}const center=new THREE.SphereGeometry(.021,16,12);center.translate(0,.017,0);add(colorGeometry(center,'#e4b23f'),'paint');await save('flower');
for(const a of [-.6,0,.6]){const g=new THREE.SphereGeometry(1,16,10);g.scale(.022,.003,.065);g.translate(0,.005,.048);g.rotateY(a);add(colorGeometry(g,'#42743a'),'paint');}await save('bilva');
const sweet=new THREE.SphereGeometry(.052,24,16),p=sweet.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=1+.032*Math.sin(x*900+y*700+z*600);p.setXYZ(i,x*s,y*s+.054,z*s);}sweet.computeVertexNormals();add(sweet,'prasad');await save('prasad');
lathe([[0,0],[.03,0],[.051,.022],[.047,.055],[.027,.085],[0,.12]],'prasad');await save('modak');
ball([0,.012,0],[.025,.012,.025],'paste');await save('chandan');
await writeFile('src/features/pooja/assets/samagri-manifest.json',JSON.stringify(manifest,null,2)+'\n');
