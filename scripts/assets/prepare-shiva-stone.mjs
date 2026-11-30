import sharp from 'sharp';
import {mkdir,writeFile} from 'node:fs/promises';
const size=512,color=new Uint8Array(size*size*3),normal=new Uint8Array(size*size*3),roughness=new Uint8Array(size*size*3);
const height=(x,y)=>Math.sin(x*2*Math.PI/size*43)*Math.cos(y*2*Math.PI/size*37)*.22+Math.sin((x+y)*2*Math.PI/size*91)*.08;
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const i=(y*size+x)*3,h=height(x,y),vein=Math.exp(-Math.abs(Math.sin(x*2*Math.PI/size*3+.3*Math.sin(y*2*Math.PI/size*2)))*65);
 const c=25+h*10+vein*7;color.set([c,c+1,c+1],i);
 normal.set([128+(height(x-1,y)-height(x+1,y))*12,128+(height(x,y-1)-height(x,y+1))*12,255],i);
 const r=144+h*15+vein*8;roughness.set([r,r,r],i);
}
const directory='public/textures/murtis/shiva';await mkdir(directory,{recursive:true});
for(const [name,data] of Object.entries({basecolor:color,normal,roughness}))await writeFile(`${directory}/${name}.webp`,await sharp(data,{raw:{width:size,height:size,channels:3}}).webp({quality:90}).toBuffer());
console.log('Created seamless polished-black-stone PBR maps for the Shivling.');
