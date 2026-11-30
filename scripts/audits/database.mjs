import nextEnv from '@next/env';
import {PrismaClient} from '@prisma/client';
nextEnv.loadEnvConfig(process.cwd());
const {readEnvironment}=await import('../../src/config/environment.ts');
const {privateConfig}=readEnvironment(process.env);
if(!privateConfig.databaseUrl){console.log('Database connectivity: skipped (DATABASE_URL is not configured).');}
else{
 const database=new PrismaClient();
 try{await database.$queryRaw`SELECT 1`;console.log('Database connectivity: passed (read-only SELECT 1).');}
 catch{console.error('Database connectivity failed; no credentials are printed.');process.exitCode=1;}
 finally{await database.$disconnect();}
}
