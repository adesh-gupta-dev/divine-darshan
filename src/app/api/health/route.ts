import {integrations} from '@/config/server';

export async function GET(){return Response.json({status:'ok',version:'0.1.0',databaseConfigured:integrations.serverProgress});}
