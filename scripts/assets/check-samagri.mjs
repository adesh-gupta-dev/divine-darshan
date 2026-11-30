import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';
import {createIO} from '../models/murti-pipeline.mjs';
const manifest=JSON.parse(await readFile('src/features/pooja/assets/samagri-manifest.json','utf8')),io=createIO();
let bytes=0,triangles=0;
for(const [id,asset] of Object.entries(manifest)){
 const data=await readFile('public'+asset.url),report=await validateBytes(data,{maxIssues:20}),doc=await io.readBinary(data),root=doc.getRoot();
 assert.equal(report.issues.numErrors,0,id+': '+JSON.stringify(report.issues.messages));
 assert.ok(data.length<3_000_000);assert.equal(root.listCameras().length,0);assert.ok(root.listMeshes().length>0);
 assert.equal(root.listNodes().some(n=>n.getExtension('KHR_lights_punctual')),false);
 for(const mesh of root.listMeshes())for(const primitive of mesh.listPrimitives()){
  assert.ok(primitive.getAttribute('TEXCOORD_0'));assert.ok(primitive.getAttribute('NORMAL'));
  const material=primitive.getMaterial();assert.ok(material.getBaseColorTexture());assert.ok(material.getNormalTexture());assert.ok(material.getMetallicRoughnessTexture());assert.ok(material.getOcclusionTexture());
  triangles+=primitive.getIndices().getCount()/3;
 }
 bytes+=data.length;console.log(`${id}: valid, ${asset.triangles} triangles, ${data.length} bytes`);
}
console.log(`Validated ${Object.keys(manifest).length} assets: ${triangles} triangles, ${bytes} total bytes.`);
