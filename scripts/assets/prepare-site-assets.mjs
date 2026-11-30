import sharp from 'sharp';
import {mkdir,readFile} from 'node:fs/promises';
await mkdir('public/icons',{recursive:true});const svg=await readFile('src/app/icon.svg');for(const size of [192,512])await sharp(svg).resize(size,size).png().toFile(`public/icons/icon-${size}.png`);
for(const id of ['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram'])for(const width of [320,480,768,1200])await sharp(`public/previews/${id}.webp`).resize(width).webp({quality:80}).toFile(`public/previews/${id}-${width}.webp`);
console.log('Prepared application icons and 32 pre-encoded responsive shrine previews.');
