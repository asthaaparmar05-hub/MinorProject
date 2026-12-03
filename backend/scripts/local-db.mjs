// Local development PostgreSQL without installing Postgres or Docker.
// Runs a real PostgreSQL server from the `embedded-postgres` npm package.
//
//   npm run db:local        (leave this terminal open while you develop)
//
// Then set in backend/.env:
//   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/nocapskills
//
// Production uses Railway PostgreSQL instead; nothing else in the app changes.
//
// IMPORTANT: the database must use UTF-8. On Windows, initdb otherwise picks the
// system code page (e.g. WIN1252), and resumes containing bullets, arrows, emoji or
// non-Latin scripts fail to save. If an older local database is not UTF-8, run
// `npm run db:fix-encoding` (non-destructive: the old database is renamed, not dropped).
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const databaseDir = path.join(here, '..', '.local-pg');
const port = Number(process.env.LOCAL_PG_PORT || 5433);
const dbName = 'nocapskills';

const pg = new EmbeddedPostgres({
  databaseDir,
  user: 'postgres',
  password: 'postgres',
  port,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  onLog: () => {},
  onError: (message) => console.error('[postgres]', String(message).trim()),
});

const firstRun = !existsSync(path.join(databaseDir, 'PG_VERSION'));
if (firstRun) {
  console.log('Initialising local PostgreSQL data directory (UTF-8)...');
  await pg.initialise();
}

await pg.start();

const client = pg.getPgClient('postgres');
await client.connect();
const { rows } = await client.query(
  'SELECT pg_encoding_to_char(encoding) AS encoding FROM pg_database WHERE datname = $1',
  [dbName],
);
if (!rows.length) {
  // template0 + C locale lets us create a UTF-8 database even in a non-UTF-8 cluster.
  await client.query(`CREATE DATABASE ${dbName} WITH ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C' LC_CTYPE 'C'`);
  console.log(`Created UTF-8 database "${dbName}". Next: npm run db:deploy && npm run db:seed`);
} else if (rows[0].encoding !== 'UTF8') {
  console.warn(
    `\nWARNING: database "${dbName}" uses ${rows[0].encoding}, not UTF-8. Resumes with symbols will fail to save.\n` +
      'Fix it with: npm run db:fix-encoding   (in another terminal, with the API stopped)\n',
  );
}
await client.end();

console.log(`\nLocal PostgreSQL is running on port ${port}.`);
console.log(`DATABASE_URL=postgresql://postgres:postgres@localhost:${port}/${dbName}`);
console.log('Press Ctrl+C to stop.\n');

let stopping = false;
async function shutdown() {
  if (stopping) return;
  stopping = true;
  console.log('\nStopping local PostgreSQL...');
  await pg.stop();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Keep the process alive.
setInterval(() => {}, 1 << 30);
