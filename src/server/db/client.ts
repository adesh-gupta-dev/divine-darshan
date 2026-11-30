import {privateConfig} from '@/config/server';
import 'server-only';
import {PrismaClient} from '@prisma/client';

const globalForPrisma=globalThis as unknown as {prisma?:PrismaClient};
export function database(){if(!privateConfig.databaseUrl)return null;return globalForPrisma.prisma??(globalForPrisma.prisma=new PrismaClient());}
