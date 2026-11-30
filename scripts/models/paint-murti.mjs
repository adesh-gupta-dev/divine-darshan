// Bake generated view-sheet colors onto existing normalized 3D sculpture UVs.
// Painting changes surface appearance, not the underlying pose or anatomy.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {ROOT,createIO,prepareMurti} from './murti-pipeline.mjs';

const id=process.env.MURTI_ID??'ganesh';
const sourceMetadata=id==='ganesh'?{}:JSON.parse(await readFile(path.join(ROOT,`assets/murtis/sources/${id}-sculpt.json`),'utf8'));
const projectionOffset=sourceMetadata.textureProjectionOffset??[0,0,0];
const directory=path.join(ROOT,`assets/murtis/sources/${id}-painted`);
await mkdir(directory,{recursive:true});
const document=await createIO().read(path.join(ROOT,id==='ganesh'?'assets/murtis/sources/ganesh-mia-stone-source.glb':`assets/murtis/sources/${id}-sculpt.glb`));
const primitives=document.getRoot().listMeshes().flatMap(mesh=>mesh.listPrimitives());
const primitiveNames=new Map(document.getRoot().listMeshes().flatMap(mesh=>mesh.listPrimitives().map(p=>[p,mesh.getName()])));
for(const primitive of primitives){
const positions=primitive.getAttribute('POSITION'),normals=primitive.getAttribute('NORMAL');
// Align the front of the asymmetric scan with the scene's +Z axis.
if(id==='ganesh')for(const attribute of [positions,normals]){
 const p=[];for(let i=0;i<attribute.getCount();i++){
  attribute.getElement(i,p);const x=p[0],z=p[2],a=Math.PI/8;
  attribute.setElement(i,[Math.cos(a)*x+Math.sin(a)*z,p[1],-Math.sin(a)*x+Math.cos(a)*z]);
 }
}
}
const TILE=1024,SPAN=1.18;
const views=[{name:'front',axis:[0,0,1],u:[1,0,0]},{name:'right',axis:[1,0,0],u:[0,0,-1]},{name:'back',axis:[0,0,-1],u:[-1,0,0]},{name:'left',axis:[-1,0,0],u:[0,0,1]}];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const project=(p,view)=>{const q=p.map((v,i)=>v+projectionOffset[i]);return [(.5+dot(q,view.u)/SPAN)*TILE,(.5-(q[1]-.5)/SPAN)*TILE,dot(q,view.axis)];};
function raster(a,b,c,width,height,visit){
 const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-8)return;
 const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
 const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
  const wa=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/d;
  const wb=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/d,wc=1-wa-wb;
  if(wa>=-.0001&&wb>=-.0001&&wc>=-.0001)visit(x,y,wa,wb,wc);
 }
}
const buffers=[];
for(const view of views){
 const depth=new Float32Array(TILE*TILE).fill(-Infinity),pixels=new Uint8Array(TILE*TILE*3).fill(236);
 for(const primitive of primitives){
 const positions=primitive.getAttribute('POSITION'),normals=primitive.getAttribute('NORMAL'),indices=primitive.getIndices();
 const P=[[],[],[]],N=[[],[],[]];
 for(let t=0;t<indices.getCount();t+=3){
  for(let j=0;j<3;j++){const i=indices.getScalar(t+j);positions.getElement(i,P[j]);normals.getElement(i,N[j]);}
  const V=P.map(p=>project(p,view));
  raster(...V,TILE,TILE,(x,y,a,b,c)=>{
   const p=y*TILE+x,z=a*V[0][2]+b*V[1][2]+c*V[2][2];if(z<depth[p])return;depth[p]=z;
   const n=[0,1,2].map(k=>a*N[0][k]+b*N[1][k]+c*N[2][k]);
   const light=.62+.23*Math.max(0,dot(n,view.axis))+.15*Math.max(0,n[1]);
   const shade=Math.round(220*light);pixels[p*3]=shade;pixels[p*3+1]=shade;pixels[p*3+2]=shade;
  });
 }
 }
 buffers.push({depth,pixels});
}
const atlas=await sharp({create:{width:TILE*2,height:TILE*2,channels:3,background:'#ececec'}}).composite(await Promise.all(buffers.map(async(b,i)=>({input:await sharp(b.pixels,{raw:{width:TILE,height:TILE,channels:3}}).png().toBuffer(),left:(i%2)*TILE,top:Math.floor(i/2)*TILE})))).png().toBuffer();
await writeFile(path.join(directory,'clay-views.png'),atlas);
if(process.argv[2]!=='bake'){console.log('Created clay-views.png: front, right / back, left.');process.exit(0);}
const paintedFile=process.argv[3];if(!paintedFile)throw new Error('Provide the generated painted 2x2 view sheet.');
const paint=await sharp(paintedFile).resize(TILE*2,TILE*2,{fit:'fill'}).removeAlpha().raw().toBuffer();
// Reject connected gray backdrop pixels when a painted silhouette differs by
// a few pixels from the clay. Otherwise exposed necks and joints acquire gray patches.
const backdrop=views.map((_,tile)=>{
 const mask=new Uint8Array(TILE*TILE),queue=new Uint32Array(TILE*TILE);let head=0,tail=0;
 const visit=p=>{if(mask[p])return;const x=p%TILE,y=Math.floor(p/TILE),i=((y+Math.floor(tile/2)*TILE)*TILE*2+x+(tile%2)*TILE)*3;
  const r=paint[i],g=paint[i+1],b=paint[i+2];if(Math.min(r,g,b)<206||Math.max(r,g,b)-Math.min(r,g,b)>16)return;
  mask[p]=1;queue[tail++]=p;
 };
 for(let i=0;i<TILE;i++){visit(i);visit((TILE-1)*TILE+i);visit(i*TILE);visit(i*TILE+TILE-1);}
 while(head<tail){const p=queue[head++],x=p%TILE,y=Math.floor(p/TILE);if(x)visit(p-1);if(x<TILE-1)visit(p+1);if(y)visit(p-TILE);if(y<TILE-1)visit(p+TILE);}
 return mask;
});
const SIZE=2048,base=new Uint8Array(SIZE*SIZE*3),coverage=new Uint8Array(SIZE*SIZE);
const original=await sharp(primitives[0].getMaterial().getMetallicRoughnessTexture().getImage()).resize(SIZE,SIZE).removeAlpha().raw().toBuffer();
const orm=Uint8Array.from(original);
for(const primitive of primitives){
const positions=primitive.getAttribute('POSITION'),normals=primitive.getAttribute('NORMAL'),indices=primitive.getIndices(),uv=primitive.getAttribute('TEXCOORD_0');
const ao=primitive.getAttribute('_BAKED_AO');
const P=[[],[],[]],N=[[],[],[]],U=[[],[],[]];
for(let t=0;t<indices.getCount();t+=3){
 for(let j=0;j<3;j++){const i=indices.getScalar(t+j);positions.getElement(i,P[j]);normals.getElement(i,N[j]);uv.getElement(i,U[j]);}
 const V=U.map(p=>[p[0]*SIZE,p[1]*SIZE]);
 raster(...V,SIZE,SIZE,(x,y,a,b,c)=>{
  const pixel=y*SIZE+x,p=[0,1,2].map(k=>a*P[0][k]+b*P[1][k]+c*P[2][k]),n=[0,1,2].map(k=>a*N[0][k]+b*N[1][k]+c*N[2][k]);
  if(ao)orm[pixel*3]=Math.round(255*(a*ao.getScalar(indices.getScalar(t))+b*ao.getScalar(indices.getScalar(t+1))+c*ao.getScalar(indices.getScalar(t+2))));
  const color=[0,0,0];let total=0,frontFaceColor=null;
  views.forEach((view,i)=>{
   const facing=dot(n,view.axis);if(facing<=.05)return;
   const q=project(p,view),sx=Math.max(0,Math.min(TILE-1,Math.floor(q[0]))),sy=Math.max(0,Math.min(TILE-1,Math.floor(q[1])));
   if(backdrop[i][sy*TILE+sx])return;
   if(buffers[i].depth[sy*TILE+sx]-q[2]>.012)return;
   const sample=((sy+Math.floor(i/2)*TILE)*TILE*2+sx+(i%2)*TILE)*3;
   const weight=facing**5;
   const sampleColor=[0,1,2].map(k=>paint[sample+k]*.87);
   // Give the front face a single projection so different view eyes do not ghost.
   if(i===0&&p[1]>.56&&facing>.2)frontFaceColor=sampleColor;
   for(let k=0;k<3;k++)color[k]+=sampleColor[k]*weight;
   total+=weight;
  });
  if(total>0){for(let k=0;k<3;k++)base[pixel*3+k]=Math.round(frontFaceColor?.[k]??color[k]/total);coverage[pixel]=1;}
  else{
   // Hidden concavities still receive a plausible surface color instead of brown holes.
   const skin=['vishnu','krishna','ram'].includes(id)?[80,133,178]:id==='hanuman'?[191,112,67]:[218,148,103];
   const fallback=p[1]<.13||p[1]>.88?[175,119,38]:p[1]<.42?(['lakshmi','durga'].includes(id)?[170,32,42]:[217,135,12]):skin;
   base.set(fallback,pixel*3);coverage[pixel]=1;
  }
  // Preserve the identity of named objects even if a generated view confuses
  // two nearby accessories. Geometry supplies the petals, shell and weapon shape.
  const name=primitiveNames.get(primitive);
  if(id!=='ganesh'&&name?.startsWith('lotus')){
   const light=(base[pixel*3]+base[pixel*3+1]+base[pixel*3+2])/3/180;
   base.set([Math.min(238,195*light),Math.min(135,70*light),Math.min(183,119*light)],pixel*3);
  }
  if(name==='conch'||name==='shankha'){
   const light=Math.max(.55,(base[pixel*3]+base[pixel*3+1]+base[pixel*3+2])/3/210);
   base.set([Math.min(230,225*light),Math.min(223,215*light),Math.min(202,187*light)],pixel*3);
  }
  if(name==='bow'){
   const light=Math.max(.65,(base[pixel*3]+base[pixel*3+1]+base[pixel*3+2])/3/150);
   base.set([Math.min(179,128*light),Math.min(116,71*light),Math.min(55,25*light)],pixel*3);
  }
  const r=base[pixel*3],g=base[pixel*3+1],bcol=base[pixel*3+2];
  const gold=r>100&&g>70&&g/r>.56&&bcol/g<.63&&(p[1]<.21||p[1]>.84||p[1]>.42&&bcol/g<.5);
  orm[pixel*3+1]=gold?145:200;orm[pixel*3+2]=gold?150:0;
 });
}
}
// Extend chart colors through the UV gutter so mobile mipmaps do not show dark seams.
for(let step=0;step<10;step++){
 const next=coverage.slice(),copy=base.slice(),packed=orm.slice();
 for(let y=1;y<SIZE-1;y++)for(let x=1;x<SIZE-1;x++){
  const p=y*SIZE+x;if(coverage[p])continue;
  for(const q of [p-1,p+1,p-SIZE,p+SIZE])if(coverage[q]){for(let k=0;k<3;k++){copy[p*3+k]=base[q*3+k];packed[p*3+k]=orm[q*3+k];}next[p]=1;break;}
 }
 base.set(copy);orm.set(packed);coverage.set(next);
}
const png=async data=>sharp(data,{raw:{width:SIZE,height:SIZE,channels:3}}).png().toBuffer();
const material=primitives[0].getMaterial();
for(const primitive of primitives)primitive.setAttribute('_BAKED_AO',null);
material.setName(`Painted_${id}_reference_colours`);
material.getBaseColorTexture().setName('Peach_gold_red_yellow_painted_basecolor').setImage(await png(base)).setMimeType('image/png');
material.getMetallicRoughnessTexture().setName('Painted_surface_AO_roughness_metallic').setImage(await png(orm)).setMimeType('image/png');
const output=path.join(directory,`${id}-painted-source.glb`);await writeFile(output,await createIO().writeBinary(document));
const reports=await prepareMurti(id,output,{outputDirectory:path.join(ROOT,`assets/murtis/candidates/${id}-painted`)});
await writeFile(path.join(directory,'painting.json'),JSON.stringify({geometrySource:id==='ganesh'?'../ganesh-mia-provenance.json':`../${id}-sculpt.json`,reference:id==='ganesh'?'User-provided painted Ganesh photo in the conversation':'Traditional deity-specific art direction in assets/murtis/briefs.json',method:'AI reference-color painting on four fixed orthographic views, projected and blended into the existing UV atlas',viewSheet:path.basename(paintedFile),geometryChanged:false,limitations:id==='ganesh'?'The scanned Javanese pose and integral carved accessories remain; this is not an exact reconstruction of the photo.':'Custom parametric sculpture with generated surface details, not a museum scan or hand-sculpted high-resolution master.'},null,2)+'\n');
console.log(JSON.stringify({deity:id,...Object.fromEntries(Object.entries(reports).map(([lod,r])=>[lod,{passed:r.technicalPassed,triangles:r.triangles,bytes:r.bytes,errors:r.errors}]))}));
