

type LoaderProps={src:string;width:number;quality?:number};
// Pre-encoded responsive images avoid cold AVIF/WebP encoding on the server.
export default function staticImageLoader({src,width}:LoaderProps){
 if(!src.startsWith('/previews/')||!src.endsWith('.webp'))return src;
 const size=width<=320?320:width<=480?480:width<=768?768:1200;
 return src.replace(/\.webp$/,`-${size}.webp`);
}
