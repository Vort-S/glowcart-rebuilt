import 'server-only';
import postgres from 'postgres';
import {drizzle} from 'drizzle-orm/postgres-js';
import * as schema from './schema';
const url=process.env.DATABASE_URL;
// Lazy connection creation lets the app build without leaking database secrets at build time.
const globalForDb=globalThis as unknown as {gcSql?:ReturnType<typeof postgres>};
export const client=globalForDb.gcSql || postgres(url || 'postgresql://invalid:invalid@localhost:5432/invalid',{prepare:false,max:5,ssl:url?.includes('localhost')?false:'require'});
if(process.env.NODE_ENV!=='production')globalForDb.gcSql=client;
export const db=drizzle(client,{schema});
