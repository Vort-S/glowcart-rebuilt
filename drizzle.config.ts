import {defineConfig} from 'drizzle-kit';
export default defineConfig({schema:'./db/schema.ts',out:'./db/migrations',dialect:'postgresql',dbCredentials:{url:process.env.DATABASE_URL || 'postgres://invalid:invalid@localhost:5432/invalid'},verbose:true,strict:true});
