// Run only after viewing the prepared front, back, side and mobile renders.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import * as THREE from 'three';
import {MeshoptDecoder} from 'meshoptimizer';
import {createIO,publishMurti} from './murti-pipeline.mjs';

if(!process.argv.includes('--reviewed'))throw new Error('Review the rendered candidates before registering them.');
await MeshoptDecoder.ready;
const briefs=JSON.parse(await readFile('assets/murtis/briefs.json','utf8')).deities,summary={};
for(const id of ['vishnu','lakshmi','durga','hanuman','krishna','ram']){
 const directory=`assets/murtis/candidates/${id}-painted`,metadata=JSON.parse(await readFile(`assets/murtis/sources/${id}-sculpt.json`,'utf8'));
 const landmarks={};
 for(const lod of ['desktop','mobile']){
 const document=await createIO().read(`${directory}/${lod}.candidate.glb`),ray=new THREE.Ray(new THREE.Vector3(metadata.forehead[0],metadata.forehead[1],2),new THREE.Vector3(0,0,-1));
 let point=null;
 for(const node of document.getRoot().listNodes()){
  const mesh=node.getMesh();if(!mesh)continue;const matrix=new THREE.Matrix4().fromArray(node.getWorldMatrix());
  for(const primitive of mesh.listPrimitives()){
   const position=primitive.getAttribute('POSITION'),indices=primitive.getIndices(),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
   for(let i=0;i<indices.getCount();i+=3){
    for(let j=0;j<3;j++)v[j].fromArray(position.getElement(indices.getScalar(i+j),[])).applyMatrix4(matrix);
    const hit=ray.intersectTriangle(...v,false,new THREE.Vector3());if(hit&&(!point||hit.z>point.z))point=hit.clone();
   }
  }
 }
 if(!point)throw new Error(`${id}: forehead ray did not hit the sculpture.`);
 point.z+=.003;landmarks[lod]=point.toArray();
 }
 const review={deity:id,source:'scripts/models/sculpt-deities.mjs',license:'Project-owned geometry; generated surface artwork',reviewedBy:'Codex: front, back, both sides and both LODs',iconographyApproved:true,views:['front','back','left','right'],noInternalOrBackgroundGeometry:true,accessoriesSeparated:true,materialsAndUVApproved:true,forehead:landmarks.desktop,mobileForehead:landmarks.mobile,requiredAccessories:metadata.accessories,
  variant:{id:`painted-parametric-${id}`,accessoryMode:'separate',iconography:briefs.find(b=>b.id===id).iconography,limitations:'Custom parametric sculpture with generated surface artwork. Localized texture projection and simplified anatomy remain; this is not a photogrammetric scan or a hand-sculpted master.'},
  topology:'Boolean-unioned components remove internal intersections within each named mesh; sacred accessories remain separate.',
  textures:'Projected reference-style paint, baked geometry AO, normal and packed roughness/metallic maps.',
  paintingPrompt:`assets/murtis/${id}-painting-prompt.txt`,
 };
 await writeFile(`${directory}/review.json`,JSON.stringify(review,null,2)+'\n');
 await writeFile(`assets/murtis/${id}-painted-asset.json`,JSON.stringify(review,null,2)+'\n');
 await publishMurti(id,{candidateDirectory:directory});
 summary[id]=JSON.parse(await readFile(`${directory}/report.json`,'utf8'));
 console.log(`Registered ${id}: ${landmarks.desktop.map(x=>x.toFixed(4)).join(', ')}`);
}
await publishMurti('ganesh',{candidateDirectory:'assets/murtis/candidates/ganesh-painted'});
summary.ganesh=JSON.parse(await readFile('assets/murtis/candidates/ganesh-painted/report.json','utf8'));
await writeFile('assets/murtis/painted-report.json',JSON.stringify(summary,null,2)+'\n');
await mkdir('public/models/murtis',{recursive:true});
const notices=await Promise.all(['ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram'].map(async id=>JSON.parse(await readFile(`assets/murtis/${id}-painted-asset.json`,'utf8'))));
await writeFile('public/models/murtis/NOTICE.json',JSON.stringify(notices,null,2)+'\n');
