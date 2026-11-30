// Project-owned parametric sculpture bases. These are not scans or generated 3D masters.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Document} from '@gltf-transform/core';
import {unwrap} from '@gltf-transform/functions';
import * as watlas from 'watlas';
import sharp from 'sharp';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {ROOT,createIO} from './murti-pipeline.mjs';
import ManifoldModule from 'manifold-3d';
import {MeshBVH} from 'three-mesh-bvh';
const manifold=await ManifoldModule();manifold.setup();

const briefs=JSON.parse(await readFile(path.join(ROOT,'assets/murtis/briefs.json'),'utf8')).deities;
const ids=process.argv.slice(2);if(!ids.length)ids.push('vishnu','lakshmi','durga','hanuman','krishna','ram');
for(const id of ids){
 let previous=null;try{previous=JSON.parse(await readFile(path.join(ROOT,`assets/murtis/sources/${id}-sculpt.json`),'utf8'));}catch{}
 const brief=briefs.find(b=>b.id===id);if(!brief||id==='ganesh')throw new Error('Use the Ganesh scan for Ganesh.');
 const seated=id==='lakshmi'||id==='durga',female=seated,offset=seated?-.27:0,shoulder=1.38+offset,headY=1.66+offset;
 const buckets=new Map();
 function add(name,g){g.deleteAttribute('uv');g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!buckets.has(name))buckets.set(name,[]);buckets.get(name).push(g);}
 function ell(name,p,s,segments=32,rings=20){const g=new THREE.SphereGeometry(1,segments,rings);g.scale(...s);g.translate(...p);add(name,g);}
 function torus(name,p,r,t=.012,rotation=[Math.PI/2,0,0]){const g=new THREE.TorusGeometry(r,t,8,48);g.rotateX(rotation[0]);g.rotateY(rotation[1]);g.rotateZ(rotation[2]);g.translate(...p);add(name,g);}
 function tube(name,points,r=.025,steps=32,sides=12){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),frames=curve.computeFrenetFrames(steps,false),v=[],ix=[];
  for(let j=0;j<=steps;j++){const t=j/steps,p=curve.getPointAt(t),radius=typeof r==='function'?r(t):r;
   for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2,q=p.clone().addScaledVector(frames.normals[j],Math.cos(a)*radius).addScaledVector(frames.binormals[j],Math.sin(a)*radius);v.push(...q.toArray());}
  }
  for(let j=0;j<steps;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,a+1,b,b,a+1,b+1);}
  const start=curve.getPointAt(0),end=curve.getPointAt(1),startIndex=v.length/3;
  v.push(...start.toArray(),...end.toArray());
  for(let i=0;i<sides;i++){ix.push(startIndex,i+1,i);const a=steps*(sides+1)+i;ix.push(startIndex+1,a,a+1);}
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(v,3)).setIndex(ix);g.computeVertexNormals();add(name,g);
 }
 function lathe(name,profile,zRatio=1,fold=0){
  const curve=new THREE.SplineCurve(profile.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.LatheGeometry(curve.getPoints(36),64),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+fold*Math.sin(a*18+y*9);p.setXYZ(i,x*f,y,z*f*zRatio);}
  g.computeVertexNormals();add(name,g);
 }
 function lotus(name,p,size=.14){
  const before=buckets.get(name)?.length??0;
  for(let i=0;i<10;i++){const a=i*Math.PI/5,g=new THREE.SphereGeometry(1,16,10);g.scale(size*.28,size*.48,size*.7);g.rotateX(.45);g.translate(0,size*.08,size*.45);g.rotateY(a);g.translate(...p);add(name,g);}
  ell(name,[p[0],p[1]+size*.1,p[2]],[size*.45,size*.25,size*.45],20,12);
 }
 function hand(name,p,gesture='grip',side=1){
  ell(name,p,[.036,.057,.021],24,16);
  for(let f=0;f<4;f++){
   const x=p[0]+(f-1.5)*.017,y=p[1]+.027+(f===1?.005:0);
   if(gesture==='blessing')tube(name,[[x,y,p[2]],[x,y+.037,p[2]+.004],[x+side*.002,y+.062-(f===3?.009:0),p[2]]],.008,10,8);
   else tube(name,[[x,y,p[2]],[x,y+.013,p[2]+.033],[x,y-.012,p[2]+.039]],.008,12,8);
  }
  tube(name,[[p[0]-side*.025,p[1]-.012,p[2]],[p[0]-side*.052,p[1]+.009,p[2]+.013],[p[0]-side*.044,p[1]+.035,p[2]+.026]],.011,12,8);
 }
 function arm(side,handPosition,upper=false,gesture='grip',level=0){
  const start=[side*.2,shoulder-.025-level*.035,upper?-.06:.005];
  const elbow=[side*(upper?.36:.31),shoulder+(upper?.02:-.23),upper?-.04:.08];
  tube('sculpture',[start,elbow,handPosition],t=>.053*(1-.4*t)+.009*Math.sin(t*Math.PI),40,16);
  hand('sculpture',handPosition,gesture,side);
  for(const [a,b,t,r] of [[start,elbow,.36,.061],[elbow,handPosition,.87,.037]]){
   const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),p=from.clone().lerp(to,t),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),to.sub(from).normalize());
   const g=new THREE.TorusGeometry(r,.007,8,28);g.applyQuaternion(q);g.translate(...p.toArray());add('sculpture',g);
  }
 }
 // Integral carved base and lotus molding, no surrounding floor.
 lathe('sculpture',[[0,0],[.45,0],[.47,.035],[.46,.075],[.41,.09],[.4,.13],[0,.13]],.72);
 for(let i=0;i<24;i++){const a=i*Math.PI/12,g=new THREE.SphereGeometry(1,16,10);g.scale(.044,.03,.095);g.rotateX(-.2);g.translate(0,.1,.36);g.rotateY(a);g.scale(1,1,.72);add('sculpture',g);}
 // Closed draped torso, shaped at shoulders, rib cage and waist.
 lathe('sculpture',[[0,.82+offset],[.145,.82+offset],[.15,.93+offset],[female?.205:.195,1.15+offset],[.23,1.29+offset],[.22,1.38+offset],[.11,1.43+offset],[.064,1.46+offset],[0,1.47+offset]],.6,.012);
 tube('sculpture',[[0,1.4+offset,0],[0,1.48+offset,0],[0,1.54+offset,0]],.057,16,20);
 if(seated){
  ell('sculpture',[0,.18,0],[.37,.06,.26],40,24);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,g=new THREE.SphereGeometry(1,24,14);g.scale(.10,.055,.23);g.translate(0,.19,.22);g.rotateY(a);add('sculpture',g);}
  ell('sculpture',[-.22,.39,.035],[.28,.15,.22],40,24);ell('sculpture',[.22,.39,.035],[.28,.15,.22],40,24);
  for(const side of [-1,1])ell('sculpture',[side*.13,.4,.23],[.10,.05,.13],32,20);
  lathe('sculpture',[[0,.32],[.38,.32],[.38,.45],[.21,.63],[.15,.68],[0,.68]],.7,.045);
 }else{
  for(const side of [-1,1]){
   const crossing=id==='krishna'&&side===1;
   tube('sculpture',[[side*.105,.91,0],[side*.115,.66,.01],[crossing?-.035:side*.11,.39,crossing?.09:.01],[crossing?-.06:side*.11,.195,.04]],t=>.09-.037*t+.006*Math.sin(t*36),40,20);
   ell('sculpture',[crossing?-.06:side*.11,.165,.095],[.06,.045,.13],32,20);
  }
  lathe('sculpture',[[0,.68],[.18,.68],[.19,.83],[.15,.95],[0,.95]],.68,.045);
  tube('sculpture',[[0,.91,.1],[.015,.67,.13],[.015,.4,.095],[0,.29,.075]],t=>.053-.023*t,32,12);
 }
 // Sculpted human/vanara face with continuous nose, cheek, brow and chin geometry.
 const head=new THREE.SphereGeometry(1,72,52),hp=head.attributes.position;
 const gaussian=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
 for(let i=0;i<hp.count;i++){
  const nx=hp.getX(i),ny=hp.getY(i),nz=hp.getZ(i),x=nx*.108,y=ny*.146;
  let z=nz*.102,xx=x*(ny<-.25?1+.18*(ny+.25):1);
  if(nz>0){
   const mask=Math.min(1,nz*4);
   z+=mask*(.031*gaussian(x,y,0,-.012,.022,.058)+.023*gaussian(x,y,0,-.035,.028,.018)+.008*gaussian(x,y,0,-.076,.043,.012));
   z+=mask*(.005*gaussian(x,y,-.044,.04,.03,.015)+.005*gaussian(x,y,.044,.04,.03,.015)-.008*gaussian(x,y,-.044,.022,.024,.013)-.008*gaussian(x,y,.044,.022,.024,.013));
   if(id==='hanuman')z+=.035*mask*gaussian(x,y,0,-.06,.07,.05);
  }
  hp.setXYZ(i,xx,y+headY,z);
 }
 head.computeVertexNormals();add('sculpture',head);
 for(const side of [-1,1]){ell('sculpture',[side*.108,headY-.004,0],[.022,.045,.017],24,18);torus('sculpture',[side*.119,headY-.052,.012],.024,.006,[0,Math.PI/2,0]);}
 // Traditional kirita crown with carved rings and inset gems.
 const crownBase=headY+.102;
 lathe('sculpture',[[0,crownBase],[.115,crownBase],[.12,crownBase+.026],[.095,crownBase+.045],[.083,crownBase+.11],[.05,crownBase+.16],[.035,crownBase+.2],[0,crownBase+.225]],1,.025);
 for(const dy of [.017,.065,.105,.15])torus('sculpture',[0,crownBase+dy,0],.12-dy*.37,.009);
 ell('sculpture',[0,crownBase+.231,0],[.024,.03,.024],24,16);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;ell('sculpture',[Math.sin(a)*.115,crownBase+.036,Math.cos(a)*.115],[.014,.022,.01],16,12);}
 // Necklaces, sacred thread, waist chain and flowing stole sculpted on the garment.
 for(const size of [.135,.18])tube('sculpture',[[-size,shoulder+.01,.095],[-size*.8,shoulder-.17,.142],[0,shoulder-.22-(size-.135)*2,.152],[size*.8,shoulder-.17,.142],[size,shoulder+.01,.095]],.009,40,8);
 ell('sculpture',[0,shoulder-.32,.163],[.028,.045,.01],24,16);
 tube('sculpture',[[-.17,shoulder,.07],[-.11,shoulder-.25,.16],[.15,.91+offset,.115]],.013,40,8);
 torus('sculpture',[0,.89+offset,0],.16,.015);
 for(const side of [-1,1])tube('sculpture',[[side*.19,shoulder+.025,.035],[side*.23,shoulder-.17,.105],[side*.17,.85+offset,.13],[side*.23,.54+offset,.07]],t=>.022+.008*Math.sin(t*Math.PI),40,10);
 // Arms and named sacred accessories.
 const hLeft=[-.37,shoulder-.22,.17],hRight=[.37,shoulder-.02,.17];
 if(id==='krishna'){
  arm(-1,[-.12,headY-.075,.18]);arm(1,[.22,headY-.09,.18]);
  tube('bansuri',[[-.3,headY-.057,.185],[.34,headY-.10,.185]],.012,32,12);
  tube('peacock_feather',[[.045,crownBase+.13,0],[.12,crownBase+.31,0]],.006,20,8);
  ell('peacock_feather',[.12,crownBase+.30,0],[.042,.081,.009],32,20);
 }else if(id==='durga'){
  const hands=[];
  for(const side of [-1,1])for(let k=0;k<4;k++){const p=[side*(.38+k*.075),shoulder-.30+k*.20,-.02-k*.012];arm(side,p,k>0,k===0&&side===1?'blessing':'grip',k);hands.push(p);}
  tube('trident',[[.605,.38,-.056],[.605,1.77,-.056]],.012);for(const side of [-1,0,1])tube('trident',[[.605,1.58,-.056],[.605+side*.08,1.65,-.056],[.605+side*.09,1.83,-.056]],.012,20,10);
  torus('chakra',[.53,shoulder+.19,-.044],.085,.012,[0,0,0]);
  tube('sword',[[.455,shoulder-.14,-.032],[.455,shoulder+.40,-.032]],.016,20,6);
  ell('conch',[-.53,shoulder+.18,-.044],[.04,.07,.035],28,20);
  lotus('lotus',[-.605,shoulder+.38,-.056],.10);
  tube('bow',[[-.37,shoulder-.60,-.032],[-.455,shoulder-.10,-.032],[-.37,shoulder+.40,-.032]],.016);
  tube('arrow',[[-.39,.55,.04],[-.39,1.39,.04]],.007,24,8);
  // Lion companion on the same sculpture base, clearly separate from the goddess.
  ell('lion',[-.4,.22,.15],[.16,.10,.25],36,24);ell('lion',[-.4,.34,.35],[.13,.15,.10],36,24);ell('lion',[-.4,.33,.42],[.09,.09,.055],32,20);
  for(const side of [-1,1]){ell('lion',[-.4+side*.085,.14,.32],[.05,.045,.11],24,16);ell('lion',[-.4+side*.09,.44,.35],[.035,.04,.02],20,12);}
 }else{
  arm(-1,hLeft);arm(1,hRight,false,id==='hanuman'||id==='lakshmi'?'blessing':'grip');
  if(id==='vishnu'||id==='lakshmi')for(const side of [-1,1])arm(side,[side*.39,shoulder+.23,-.05],true);
  if(id==='vishnu'){
   torus('chakra',[.39,shoulder+.34,-.05],.085,.013,[0,0,0]);
   ell('shankha',[-.39,shoulder+.34,-.05],[.04,.075,.035],32,24);
   tube('gada',[[-.39,.25,.17],[-.39,shoulder-.12,.17]],.014);ell('gada',[-.39,.42,.17],[.075,.09,.075],32,20);
   lotus('lotus',[.37,shoulder+.05,.17],.10);
  }else if(id==='lakshmi'){
   for(const side of [-1,1]){tube(side===1?'lotus_right':'lotus_left',[[side*.39,shoulder+.22,-.05],[side*.39,shoulder+.32,-.05]],.008);lotus(side===1?'lotus_right':'lotus_left',[side*.39,shoulder+.36,-.05],.11);}
   ell('wealth_vessel',[-.37,shoulder-.25,.19],[.06,.05,.06],32,20);
  }else if(id==='hanuman'){
   tube('gada',[[-.37,.25,.17],[-.37,shoulder-.12,.17]],.016);ell('gada',[-.37,.43,.17],[.085,.11,.085],36,24);
   tube('sculpture',[[0,.57,-.07],[-.25,.73,-.15],[-.39,1.35,-.15],[-.3,1.72,-.12],[-.18,1.68,-.1]],.022,60,12);
  }else if(id==='ram'){
   tube('bow',[[-.27,.22,.17],[-.37,shoulder-.22,.17],[-.27,1.77,.17]],.014,48,12);
   tube('bow_string',[[-.27,.22,.17],[-.27,1.77,.17]],.003,32,6);
   tube('arrow',[[.37,.3,.17],[.37,1.74,.17]],.006,32,8);
   ell('arrow',[.37,1.77,.17],[.022,.045,.006],16,10);
   tube('quiver',[[.12,.97,-.17],[.18,1.48,-.17]],.046,28,16);
   for(let i=0;i<3;i++)tube('quiver',[[.16+i*.02,1.35,-.17],[.18+i*.02,1.65,-.17]],.005,20,8);
  }
 }
 const document=new Document(),buffer=document.createBuffer();
 const scene=document.createScene();const all=[];
 for(const [name,parts] of buckets){
  const solids=parts.map((g,i)=>{
   const mesh=new manifold.Mesh({numProp:3,vertProperties:g.attributes.position.array,triVerts:Uint32Array.from(g.index.array),tolerance:1e-5});mesh.merge();
   const solid=new manifold.Manifold(mesh);if(solid.status()!=='NoError')throw new Error(`${id}/${name}/${i}: ${solid.status()}`);return solid;
  });
  const combined=manifold.Manifold.union(solids),result=combined.getMesh();
  if(combined.status()!=='NoError')throw new Error(`${id}/${name}: union failed`);
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(result.vertProperties,3)).setIndex(new THREE.BufferAttribute(result.triVerts,1));g.computeVertexNormals();g.computeBoundingBox();all.push({name,g});
  combined.delete();for(const solid of solids)solid.delete();for(const g of parts)g.dispose();
 }
 const bounds=new THREE.Box3();for(const {g} of all)bounds.union(g.boundingBox);
 const center=bounds.getCenter(new THREE.Vector3()),height=bounds.max.y-bounds.min.y;
 for(const {g} of all){g.translate(-center.x,-bounds.min.y,-center.z);g.scale(1/height,1/height,1/height);}
 const occluders=mergeGeometries(all.map(({g})=>g),false),bvh=new MeshBVH(occluders);
 const point=new THREE.Vector3(),normal=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),ray=new THREE.Ray();
 for(const {g} of all){
  const ao=new Float32Array(g.attributes.position.count);
  for(let i=0;i<ao.length;i++){
   point.fromBufferAttribute(g.attributes.position,i);normal.fromBufferAttribute(g.attributes.normal,i).normalize();
   u.set(Math.abs(normal.y)<.9?0:1,Math.abs(normal.y)<.9?1:0,0).cross(normal).normalize();v.crossVectors(normal,u);ray.origin.copy(point).addScaledVector(normal,.0005);let blocked=0;
   for(let j=0;j<8;j++){const angle=j*2.399963,r=Math.sqrt((j+.5)/8);ray.direction.copy(u).multiplyScalar(Math.cos(angle)*r).addScaledVector(v,Math.sin(angle)*r).addScaledVector(normal,Math.sqrt(1-r*r));const hit=bvh.raycastFirst(ray,THREE.DoubleSide,0,.075);if(hit)blocked+=1-hit.distance/.075;}
   ao[i]=1-.65*blocked/8;
  }
  g.setAttribute('ao',new THREE.Float32BufferAttribute(ao,1));
 }
 occluders.dispose();
 const texture=async(name,color)=>document.createTexture(name).setMimeType('image/png').setImage(await sharp({create:{width:16,height:16,channels:3,background:color}}).png().toBuffer());
 const packed=await texture('ORM',{r:255,g:190,b:0}),material=document.createMaterial('Clay_ready_for_reference_painting').setBaseColorTexture(await texture('Base','#c4b9a6')).setNormalTexture(await texture('Normal',{r:128,g:128,b:255})).setMetallicRoughnessTexture(packed).setOcclusionTexture(packed);
 for(const {name,g} of all){
  const acc=(n,array,type)=>document.createAccessor(n).setArray(array).setType(type).setBuffer(buffer);
  const primitive=document.createPrimitive().setAttribute('POSITION',acc(name+'_positions',g.attributes.position.array,'VEC3')).setAttribute('NORMAL',acc(name+'_normals',g.attributes.normal.array,'VEC3')).setAttribute('_BAKED_AO',acc(name+'_ao',g.attributes.ao.array,'SCALAR')).setIndices(acc(name+'_indices',g.index.array,'SCALAR')).setMaterial(material);
  scene.addChild(document.createNode(name).setMesh(document.createMesh(name).addPrimitive(primitive)));g.dispose();
 }
 await document.transform(unwrap({watlas,texcoord:0,groupBy:'scene'}));
 const destination=path.join(ROOT,`assets/murtis/sources/${id}-sculpt.glb`);await writeFile(destination,await createIO().writeBinary(document));
 const forehead=[-center.x/height,(headY+.063-bounds.min.y)/height,(.119-center.z)/height];
 const textureProjectionOffset=forehead.map((v,i)=>(previous?.forehead[i]??v)+(previous?.textureProjectionOffset?.[i]??0)-v);
 await writeFile(path.join(ROOT,`assets/murtis/sources/${id}-sculpt.json`),JSON.stringify({deity:id,source:'Project-owned parametric geometry in scripts/models/sculpt-deities.mjs',license:'Project-owned geometry',forehead,textureProjectionOffset,iconography:brief.iconography,accessories:brief.accessories,limitations:'Parametric sculpture base with generated paint; not a photogrammetric scan or a hand-sculpted master.'},null,2)+'\n');
 console.log(`${id}: source created; ${all.length} named meshes; forehead ${forehead.map(x=>x.toFixed(4)).join(',')}`);
}
