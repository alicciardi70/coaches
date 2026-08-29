import fs from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const sql=neon(process.env.DATABASE_URL); const seed=await fs.readFile(new URL('../db/seed.sql',import.meta.url),'utf8');
await sql.query(seed); console.log('Connecticut rinks and MVP demo records seeded.');
