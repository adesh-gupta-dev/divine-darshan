// Reproducible conversion of the CC0 Minneapolis Institute of Art sculpture scan.
// This is a Javanese stone Ganesh, NOT a reconstruction of the user's painted murti.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import * as THREE from 'three';
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MeshBVH} from 'three-mesh-bvh';
import {Document} from '@gltf-transform/core';
import {unwrap} from '@gltf-transform/functions';
import * as watlas from 'watlas';
import sharp from 'sharp';
import {ROOT,createIO,prepareMurti} from './murti-pipeline.mjs';

const directory=path.join(ROOT,'assets/murtis/sources'),source=await readFile(path.join(directory,'ganesh-mia-source.stl'));
let geometry=new STLLoader().parse(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength));
geometry.rotateX(-Math.PI/2);geometry.computeBoundingBox();
const box=geometry.boundingBox,center=box.getCenter(new THREE.Vector3()),height=box.max.y-box.min.y;
geometry.translate(-center.x,-box.min.y,-center.z);geometry.scale(1/height,1/height,1/height);
geometry.deleteAttribute('normal');geometry=mergeVertices(geometry,1e-6);geometry.computeVertexNormals();
console.log(`Authentic scan: ${geometry.index.count/3} triangles, ${geometry.attributes.position.count} vertices.`);
const bvh=new MeshBVH(geometry),ao=new Float32Array(geometry.attributes.position.count);
const position=new THREE.Vector3(),normal=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),direction=new THREE.Vector3(),ray=new THREE.Ray();
for(let i=0;i<ao.length;i++){
  position.fromBufferAttribute(geometry.attributes.position,i);normal.fromBufferAttribute(geometry.attributes.normal,i).normalize();
  u.set(Math.abs(normal.y)<.9?0:1,Math.abs(normal.y)<.9?1:0,0).cross(normal).normalize();v.crossVectors(normal,u);
  ray.origin.copy(position).addScaledVector(normal,.0007);let occlusion=0;
  for(let j=0;j<16;j++){
    const a=j*2.399963,r=Math.sqrt((j+.5)/16),z=Math.sqrt(1-r*r);
    direction.copy(u).multiplyScalar(Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r).addScaledVector(normal,z);ray.direction.copy(direction);
    const hit=bvh.raycastFirst(ray,THREE.DoubleSide,0,.1);if(hit)occlusion+=1-hit.distance/.1;
  }
  ao[i]=1-.72*occlusion/16;
}
console.log('Baked vertex ambient occlusion from the scanned geometry.');
const document=new Document(),buffer=document.createBuffer();
const accessor=(name,array,type)=>document.createAccessor(name).setBuffer(buffer).setType(type).setArray(array);
const primitive=document.createPrimitive().setAttribute('POSITION',accessor('scan_positions',geometry.attributes.position.array,'VEC3')).setAttribute('NORMAL',accessor('scan_normals',geometry.attributes.normal.array,'VEC3')).setAttribute('_SCAN_AO',accessor('baked_ao',ao,'SCALAR')).setIndices(accessor('scan_indices',geometry.index.array,'SCALAR'));
document.createScene().addChild(document.createNode('Ganesha_Javanese_MIA_CC0').setMesh(document.createMesh('Integral_carved_stone_Ganesha').addPrimitive(primitive)));
await document.transform(unwrap({watlas,texcoord:0,groupBy:'scene'}));
console.log('Generated UV atlas.');
const size=1024,total=size*size,base=new Uint8Array(total*3),orm=new Uint8Array(total*3),normalMap=new Uint8Array(total*3),coverage=new Uint8Array(total);
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const p=(y*size+x)*3,grain=((Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>0)%7-3;
 base[p]=57+grain;base[p+1]=56+grain;base[p+2]=52+grain;
 orm[p]=255;orm[p+1]=142+Math.round(Math.sin(x*.17)*Math.sin(y*.21)*5);orm[p+2]=0;
 normalMap[p]=128+Math.round(Math.sin(x*.18+y*.12)*2);normalMap[p+1]=128+Math.round(Math.cos(x*.13-y*.2)*2);normalMap[p+2]=255;
}
const uv=primitive.getAttribute('TEXCOORD_0'),values=primitive.getAttribute('_SCAN_AO'),indices=primitive.getIndices();
const A=[],B=[],C=[],triangle=[];
for(let t=0;t<indices.getCount();t+=3){
 for(let j=0;j<3;j++)triangle[j]=indices.getScalar(t+j);
 uv.getElement(triangle[0],A);uv.getElement(triangle[1],B);uv.getElement(triangle[2],C);
 const ax=A[0]*(size-1),ay=A[1]*(size-1),bx=B[0]*(size-1),by=B[1]*(size-1),cx=C[0]*(size-1),cy=C[1]*(size-1);
 const denom=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(denom)<1e-8)continue;
 const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(size-1,Math.ceil(Math.max(ax,bx,cx))),minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(size-1,Math.ceil(Math.max(ay,by,cy)));
 const va=values.getScalar(triangle[0]),vb=values.getScalar(triangle[1]),vc=values.getScalar(triangle[2]);
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
  const wa=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/denom,wb=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/denom,wc=1-wa-wb;
  if(wa<-.002||wb<-.002||wc<-.002)continue;
  const pixel=y*size+x;orm[pixel*3]=Math.round((wa*va+wb*vb+wc*vc)*255);coverage[pixel]=1;
 }
}
// Dilate the baked AO into chart padding to avoid sampling white seams.
for(let step=0;step<5;step++){
 const next=coverage.slice(),copy=orm.slice();
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
  const p=y*size+x;if(coverage[p])continue;
  for(const n of [p-1,p+1,p-size,p+size])if(coverage[n]){copy[p*3]=orm[n*3];next[p]=1;break;}
 }
 orm.set(copy);coverage.set(next);
}
const png=async pixels=>sharp(pixels,{raw:{width:size,height:size,channels:3}}).png().toBuffer();
const texture=(name,image)=>document.createTexture(name).setMimeType('image/png').setImage(image);
const packed=texture('Baked_AO_R_Stone_Roughness_G_Metallic_B',await png(orm));
const material=document.createMaterial('Polished_dark_stone_procedural_surface').setBaseColorTexture(texture('Stone_micrograin_basecolor',await png(base))).setNormalTexture(texture('Stone_micrograin_normal',await png(normalMap))).setMetallicRoughnessTexture(packed).setOcclusionTexture(packed).setMetallicFactor(1).setRoughnessFactor(1);
primitive.setMaterial(material).setAttribute('_SCAN_AO',null);
const output=path.join(directory,'ganesh-mia-stone-source.glb');await writeFile(output,await createIO().writeBinary(document));
await writeFile(path.join(directory,'ganesh-mia-provenance.json'),JSON.stringify({title:'Ganesha, 10th–11th century, Java',creator:'Minneapolis Institute of Art',license:'CC0-1.0',source:'https://commons.wikimedia.org/wiki/File:Ganesha,_10th_-_11th_C_CE_-_3D_model_by_Minneapolis_Institute_of_Art_-_Sketchfab.stl',museum:'https://collections.artsmia.org/art/81675/ganesha-indonesia',geometry:'Original museum scan, transformed and simplified',textures:'New procedural stone base/normal/roughness maps, geometry-baked ambient occlusion; not original scan photography',matchesUserReference:false,limitations:'Historic Javanese iconographic variant: holds rosary, axe, tusk and sweet bowl. No pink lotus or blessing palm. Carved accessories are integral to the scan, not separate accessory meshes.'},null,2)+'\n');
const reports=await prepareMurti('ganesh',output,{outputDirectory:path.join(ROOT,'assets/murtis/candidates/ganesh-mia')});
console.log(JSON.stringify(reports,null,2));geometry.dispose();
