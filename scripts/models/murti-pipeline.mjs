import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {center,dedup,getBounds,meshopt,prune,simplify,tangents,textureCompress,unpartition,unweld,weld} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
import * as MikkTSpace from 'three/examples/jsm/libs/mikktspace.module.js';
import validator from 'gltf-validator';
import {createHash} from 'node:crypto';

export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const BUDGETS={desktop:{min:20000,max:40000,target:30000,texture:2048,error:.005},mobile:{min:5000,max:15000,target:10000,texture:1024,error:.015}};
const briefs=JSON.parse(await readFile(path.join(ROOT,'assets/murtis/briefs.json'),'utf8'));
export const createIO=()=>new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const recordPath=(id)=>path.join(ROOT,'assets/murtis/candidates',id);
function deityBrief(id){const brief=briefs.deities.find(d=>d.id===id);if(!brief)throw new Error(`Unknown murti: ${id}. Use one of ${briefs.deities.map(d=>d.id).join(', ')}.`);return brief;}
export function countTriangles(document){
  let total=0;
  for(const node of document.getRoot().listNodes()){
    const mesh=node.getMesh();if(!mesh)continue;
    for(const primitive of mesh.listPrimitives()){
      if(primitive.getMode()!==4)throw new Error('Only triangle primitives are accepted. Triangulate the source before preparing it.');
      total+=(primitive.getIndices()??primitive.getAttribute('POSITION')).getCount()/3;
    }
  }
  return total;
}
export async function inspectMurti(document,bytes,lod){
  const budget=BUDGETS[lod];if(!budget)throw new Error('LOD must be desktop or mobile.');
  const root=document.getRoot(),errors=[],warnings=[];
  const triangles=countTriangles(document),bounds=root.listScenes()[0]?getBounds(root.listScenes()[0]):null;
  if(root.listScenes().length!==1)errors.push('A murti must contain exactly one scene.');
  if(triangles<budget.min||triangles>budget.max)errors.push(`${lod} has ${triangles} triangles; required ${budget.min}-${budget.max}.`);
  if(bytes.byteLength>=3000000)errors.push(`GLB is ${bytes.byteLength} bytes; it must be below 3,000,000.`);
  if(root.listCameras().length)errors.push('Cameras must not be exported.');
  if(root.listExtensionsUsed().some(e=>e.extensionName==='KHR_lights_punctual'))errors.push('Lights must not be exported.');
  if(root.listAnimations().length||root.listSkins().length)errors.push('The source must be a static sculpture, without animation or a rig.');
  if(!bounds||bounds.min.some(x=>!Number.isFinite(x))||bounds.max.some(x=>!Number.isFinite(x)))errors.push('Invalid or empty bounds.');
  else{
    const centerX=(bounds.min[0]+bounds.max[0])/2,centerZ=(bounds.min[2]+bounds.max[2])/2,height=bounds.max[1]-bounds.min[1];
    if(Math.abs(bounds.min[1])>.002||Math.abs(centerX)>.002||Math.abs(centerZ)>.002)errors.push('Origin must be horizontally centered with ground at Y=0.');
    if(Math.abs(height-1)>.003)errors.push('Prepared assets must be normalized to one metre in height.');
  }
  for(const mesh of root.listMeshes())for(const primitive of mesh.listPrimitives()){
    if(!primitive.getAttribute('NORMAL'))errors.push(`Missing normals: ${mesh.getName()||'unnamed mesh'}.`);
    if(!primitive.getAttribute('TEXCOORD_0'))errors.push(`Missing UV0: ${mesh.getName()||'unnamed mesh'}.`);
    if(!primitive.getMaterial())errors.push(`Missing PBR material: ${mesh.getName()||'unnamed mesh'}.`);
  }
  for(const material of root.listMaterials()){
    const maps={baseColor:material.getBaseColorTexture(),normal:material.getNormalTexture(),metallicRoughness:material.getMetallicRoughnessTexture(),ambientOcclusion:material.getOcclusionTexture()};
    for(const [slot,texture] of Object.entries(maps))if(!texture)errors.push(`Missing ${slot} map on ${material.getName()||'unnamed material'}.`);
    if(material.getExtension('KHR_materials_unlit'))errors.push('Unlit materials cannot respond to the temple lighting.');
  }
  const textures=[];
  for(const texture of root.listTextures()){
    const image=texture.getImage();if(!image){errors.push('An embedded texture image is missing.');continue;}
    const meta=await sharp(image).metadata();textures.push({name:texture.getName(),width:meta.width,height:meta.height,format:meta.format});
    if(!meta.width||!meta.height||meta.width>2048||meta.height>2048)errors.push(`Texture exceeds 2048px or has invalid dimensions: ${texture.getName()}.`);
  }
  try{
    const gltf=await validator.validateBytes(bytes,{maxIssues:100});
    for(const issue of gltf.issues.messages??[])if(issue.severity===0)errors.push(`glTF ${issue.code}: ${issue.message}`);
    else if(issue.severity===1)warnings.push(`glTF ${issue.code}: ${issue.message}`);
  }catch(error){errors.push(`Invalid glTF/GLB: ${String(error)}`);}
  return {technicalPassed:errors.length===0,lod,triangles,bytes:bytes.byteLength,bounds,textures,meshNames:root.listMeshes().map(m=>m.getName()),errors:[...new Set(errors)],warnings,
    manualReviewRequired:['iconographic accuracy and peaceful expression','front, back and both side views','upright Y axis and +Z forward','UV seams and texel density','unnecessary internal geometry and any background or ground mesh','separate named sacred accessories','normal/ORM texture contents and physically plausible material response']};
}
export async function prepareMurti(id,input,{outputDirectory}={}){
  const brief=deityBrief(id),io=createIO();await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready,MikkTSpace.ready]);
  const source=await io.read(path.resolve(input));
  if(source.getRoot().listAnimations().length||source.getRoot().listSkins().length)throw new Error('Use an unrigged static sculpture source.');
  for(const camera of source.getRoot().listCameras())camera.dispose();
  for(const extension of source.getRoot().listExtensionsUsed())if(extension.extensionName==='KHR_lights_punctual')extension.dispose();
  await source.transform(prune({keepAttributes:true,keepSolidTextures:true}),dedup(),weld(),center({pivot:'below'}));
  const scene=source.getRoot().getDefaultScene()??source.getRoot().listScenes()[0];
  if(!scene)throw new Error('Source has no scene.');
  const bounds=getBounds(scene),height=bounds.max[1]-bounds.min[1];if(!(height>0))throw new Error('Source has no valid height.');
  const holder=source.createNode('Murti_YUp_GroundCentered').setScale([1/height,1/height,1/height]);
  for(const node of [...scene.listChildren()])holder.addChild(node);scene.addChild(holder);
  await source.transform(center({pivot:'below'}));
  const normalized=await io.writeBinary(source),directory=outputDirectory??recordPath(id);await mkdir(directory,{recursive:true});
  const reports={};
  for(const [lod,budget] of Object.entries(BUDGETS)){
    const document=await io.readBinary(normalized),triangles=countTriangles(document);
    // Do not invent surface detail by subdividing a low-detail source to meet a count.
    if(triangles>budget.target)await document.transform(simplify({simplifier:MeshoptSimplifier,ratio:budget.target/triangles,error:budget.error}));
    if(lod==='mobile')for(const error of [.03,.06]){
      const remaining=countTriangles(document);if(remaining<=budget.max)break;
      await document.transform(simplify({simplifier:MeshoptSimplifier,ratio:budget.target/remaining,error}));
    }
    await document.transform(
      textureCompress({encoder:sharp,resize:[budget.texture,budget.texture],targetFormat:'webp',slots:/baseColorTexture/,quality:85,effort:70}),
      textureCompress({encoder:sharp,resize:[budget.texture,budget.texture],targetFormat:'webp',slots:/^(?!baseColorTexture).*$/,lossless:true,effort:70}),
      unweld(),tangents({generateTangents:MikkTSpace.generateTangents}),weld(),prune({keepAttributes:true,keepSolidTextures:true}),unpartition(),
    );
    // Decimation can remove an extremal vertex at the base or crown. Normalize
    // each finished LOD again rather than publishing a floating mobile model.
    const lodScene=document.getRoot().getDefaultScene()??document.getRoot().listScenes()[0],lodBounds=getBounds(lodScene),lodHeight=lodBounds.max[1]-lodBounds.min[1];
    const lodRoot=document.createNode(`${lod}_YUp_GroundCentered`).setScale([1/lodHeight,1/lodHeight,1/lodHeight]);
    for(const node of [...lodScene.listChildren()])lodRoot.addChild(node);lodScene.addChild(lodRoot);
    await document.transform(center({pivot:'below'}),meshopt({encoder:MeshoptEncoder,level:'high'}));
    const bytes=await io.writeBinary(document);await writeFile(path.join(directory,`${lod}.candidate.glb`),bytes);
    // Inspect the decoded written file, including compression quantization and final transforms.
    reports[lod]=await inspectMurti(await io.readBinary(bytes),bytes,lod);
  }
  await writeFile(path.join(directory,'report.json'),JSON.stringify(reports,null,2)+'\n');
  const reviewFile=path.join(directory,'review.json');
  try{await readFile(reviewFile);}catch{await writeFile(reviewFile,JSON.stringify({deity:id,source:null,license:null,reviewedBy:null,iconographyApproved:false,views:[],noInternalOrBackgroundGeometry:false,accessoriesSeparated:false,materialsAndUVApproved:false,forehead:null,requiredAccessories:brief.accessories},null,2)+'\n');}
  return reports;
}
export async function publishMurti(id,{candidateDirectory}={}){
  const brief=deityBrief(id),directory=candidateDirectory??recordPath(id),reports=JSON.parse(await readFile(path.join(directory,'report.json'),'utf8'));
  const review=JSON.parse(await readFile(path.join(directory,'review.json'),'utf8'));
  // An intact museum carving has integral accessories. Record its iconographic
  // variant explicitly rather than claiming it matches a different model brief.
  const integral=review.variant?.accessoryMode==='integral'&&review.variant?.id&&review.variant?.iconography&&review.variant?.limitations;
  if(!review.source||!review.license||!review.reviewedBy||!review.iconographyApproved||!review.noInternalOrBackgroundGeometry||(!review.accessoriesSeparated&&!integral)||!review.materialsAndUVApproved||!['front','back','left','right'].every(view=>review.views.includes(view)))throw new Error('Complete the source/license and visual review record before publishing. Automated checks alone cannot certify iconography.');
  if(!Array.isArray(review.forehead)||review.forehead.length!==3||!review.forehead.every(Number.isFinite))throw new Error('Set the reviewed forehead point in the normalized model coordinates.');
  const io=createIO(),versions={};await MeshoptDecoder.ready;
  for(const lod of ['desktop','mobile']){
    const bytes=await readFile(path.join(directory,`${lod}.candidate.glb`));const report=await inspectMurti(await io.readBinary(bytes),bytes,lod);
    if(!report.technicalPassed)throw new Error(`${lod} failed:\n${report.errors.join('\n')}`);
    reports[lod]=report;
    versions[lod]=createHash('sha256').update(bytes).digest('hex').slice(0,12);
  }
  const meshNames=reports.desktop.meshNames.map(n=>n.toLowerCase());
  if(!integral)for(const accessory of brief.accessories)if(!meshNames.some(name=>name.includes(accessory)))throw new Error(`No separately named ${accessory} mesh. Verify the asset and use the brief's accessory names.`);
  const target=path.join(ROOT,'public/models/murtis',id);await mkdir(target,{recursive:true});
  for(const lod of ['desktop','mobile'])await copyFile(path.join(directory,`${lod}.candidate.glb`),path.join(target,`${lod}.glb`));
  const manifestFile=path.join(ROOT,'src/features/deities/assets/murti-manifest.json'),manifest=JSON.parse(await readFile(manifestFile,'utf8'));
  const b=reports.desktop.bounds,width=b.max[0]-b.min[0],depth=b.max[2]-b.min[2];
  manifest.assets[id]={desktop:`/models/murtis/${id}/desktop.glb?v=${versions.desktop}`,mobile:`/models/murtis/${id}/mobile.glb?v=${versions.mobile}`,displayScale:Math.min(2.6,2.8/width,2.2/depth),forehead:review.forehead,source:review.source,license:review.license,reviewedBy:review.reviewedBy};
  if(review.variant)manifest.assets[id].variant=review.variant;
  if(Array.isArray(review.mobileForehead)&&review.mobileForehead.length===3&&review.mobileForehead.every(Number.isFinite))manifest.assets[id].mobileForehead=review.mobileForehead;
  await writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');return manifest.assets[id];
}
async function main(){
  const [command,id,input]=process.argv.slice(2);
  if(command==='briefs'){
    const style='Realistic, spiritually respectful traditional Indian temple murti in antique bronze and brass patina. Sculptural human proportions, peaceful expression, detailed crown, ornaments and drapery. Fully detailed front, sides and back. Integral plinth, Y up, +Z forward, ground-centered origin. Separate named sacred accessory meshes.';
    const negative='cartoon, anime, toy, fantasy armour, text, watermark, background, scenery, ground plane, cameras, lights, fused fingers, unintentionally missing or extra arms, damaged sculpture';
    console.log(JSON.stringify(briefs.deities.map(deity=>({deity:deity.id,model:'tripo3d/p2/text-to-3d',input:{prompt:`${deity.artDirection??style} ${deity.iconography}`,negative_prompt:negative,face_limit:30000,texture:true,pbr:true,texture_quality:'detailed',delight:true,export_uv:true,quad:false}})),null,2));return;
  }
  if(command==='prepare'&&id&&input){const reports=await prepareMurti(id,input);console.log(JSON.stringify(reports,null,2));if(Object.values(reports).some(r=>!r.technicalPassed))process.exitCode=1;return;}
  if(command==='publish'&&id){console.log(JSON.stringify(await publishMurti(id),null,2));return;}
  if(command==='check'&&id&&input){await MeshoptDecoder.ready;const bytes=await readFile(input);const report=await inspectMurti(await createIO().readBinary(bytes),bytes,id);console.log(JSON.stringify(report,null,2));if(!report.technicalPassed)process.exitCode=1;return;}
  throw new Error('Use: briefs | prepare <deity> <source.glb> | check <desktop|mobile> <file.glb> | publish <deity>.');
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)main().catch(error=>{console.error(error.message);process.exitCode=1;});
