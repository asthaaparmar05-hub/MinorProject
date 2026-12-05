require('./config/tls'); // first: outgoing HTTPS must trust the OS certificate store
const env = require('./config/env');
const app = require('./app');
const prisma = require('./config/database');

const server = app.listen(env.PORT, () => {
  console.log(`NoCapSkills API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  checkDatabaseEncoding();
});

// Resumes contain bullets, arrows, emoji and non-Latin scripts; a non-UTF-8 database
// rejects them. Railway PostgreSQL is UTF-8; this catches misconfigured local databases.
async function checkDatabaseEncoding() {
  try {
    const [row] = await prisma.$queryRaw`SELECT pg_encoding_to_char(encoding) AS encoding FROM pg_database WHERE datname = current_database()`;
    if (row?.encoding !== 'UTF8') {
      console.warn(
        `WARNING: the database encoding is ${row?.encoding}, not UTF-8. Resume uploads with symbols will fail.` +
          ' For the local database run: npm run db:fix-encoding',
      );
    }
  } catch (err) {
    console.warn('Could not check database encoding:', err.message);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
