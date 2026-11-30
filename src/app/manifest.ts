import type {MetadataRoute} from 'next';

export default function manifest():MetadataRoute.Manifest{return {name:'Divine Darshan',short_name:'Darshan',description:'Accessible devotional guidance and optional interactive 3D Hindu shrines.',start_url:'/',scope:'/',display:'standalone',background_color:'#191510',theme_color:'#241d16',lang:'en',icons:[{src:'/icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]};}
