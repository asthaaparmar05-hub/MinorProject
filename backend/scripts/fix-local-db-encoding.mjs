// Repairs a LOCAL development database that was created with a non-UTF-8 encoding
// (e.g. WIN1252 on Windows). Non-destructive:
//   1. renames the old database to nocapskills_<encoding>_backup_<timestamp> (kept, not dropped)
//   2. creates a fresh UTF-8 "nocapskills" database
//   3. applies migrations and the reference-data seed
//   4. copies user accounts (logins) from the old database so people can still sign in
// Profiles, resumes, skills and analyses are NOT copied; students re-enter or re-run them.
//
//   npm run db:fix-encoding      (local DB running via `npm run db:local`, API stopped)
//
// Never run this against a production database. It refuses non-localhost URLs.
import 'dotenv/config';
import pg from 'pg';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = new URL(process.env.DATABASE_URL);
if (!['localhost', '127.0.0.1', '::1'].includes(url.hostname)) {
  console.error(`Refusing to run: DATABASE_URL points at ${url.hostname}, not a local database.`);
  process.exit(1);
}
const dbName = url.pathname.slice(1);
const adminUrl = new URL(url);
adminUrl.pathname = '/postgres';

const admin = new pg.Client({ connectionString: adminUrl.toString() });
await admin.connect();

const { rows } = await admin.query('SELECT pg_encoding_to_char(encoding) AS encoding FROM pg_database WHERE datname = $1', [dbName]);
if (!rows.length) {
  console.error(`Database "${dbName}" does not exist. Start it with npm run db:local.`);
  process.exit(1);
}
const encoding = rows[0].encoding;
if (encoding === 'UTF8') {
  console.log(`Database "${dbName}" already uses UTF-8. Nothing to do.`);
  await admin.end();
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const backupName = `${dbName}_${encoding.toLowerCase()}_backup_${stamp}`;
console.log(`"${dbName}" uses ${encoding}. Renaming it to "${backupName}" and creating a UTF-8 replacement...`);

const { rows: active } = await admin.query('SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname = $1', [dbName]);
if (active[0].n > 0) {
  console.error(`${active[0].n} open connection(s) to "${dbName}". Stop the API (and Prisma Studio) and try again.`);
  await admin.end();
  process.exit(1);
}
await admin.query(`ALTER DATABASE "${dbName}" RENAME TO "${backupName}"`);
await admin.query(`CREATE DATABASE "${dbName}" WITH ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C' LC_CTYPE 'C'`);
await admin.end();

console.log('Applying migrations and seed...');
execSync('npx prisma migrate deploy', { cwd: backendDir, stdio: 'inherit' });
execSync('node prisma/seed.js', { cwd: backendDir, stdio: 'inherit' });

// Copy login accounts so existing local users can still sign in.
const backupUrl = new URL(url);
backupUrl.pathname = `/${backupName}`;
const oldDb = new pg.Client({ connectionString: backupUrl.toString() });
const newDb = new pg.Client({ connectionString: url.toString() });
await oldDb.connect();
await newDb.connect();
const users = (await oldDb.query('SELECT id, name, email, password_hash, created_at, updated_at FROM users')).rows;
for (const u of users) {
  await newDb.query(
    'INSERT INTO users (id, name, email, password_hash, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (email) DO NOTHING',
    [u.id, u.name, u.email, u.password_hash, u.created_at, u.updated_at],
  );
}
await oldDb.end();
await newDb.end();

console.log(`\nDone. "${dbName}" is now UTF-8 and ${users.length} login account(s) were copied.`);
console.log(`The old database is kept as "${backupName}". Drop it yourself when you no longer need it.`);
