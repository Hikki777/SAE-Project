const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname);
const prismaDirectory = path.resolve(projectRoot, 'prisma');
const testDatabase = path.resolve(prismaDirectory, 'test.db');
const cleanTemplate = path.resolve(projectRoot, 'build/temp_db/virgin.db');
const relativeToPrisma = path.relative(prismaDirectory, testDatabase);

if (relativeToPrisma !== 'test.db' || !testDatabase.startsWith(`${prismaDirectory}${path.sep}`)) {
  throw new Error('La ruta de prueba esta fuera de prisma/test.db; se cancela la preparacion.');
}

if (!fs.existsSync(cleanTemplate)) {
  throw new Error(`No se encuentra la base plantilla vacia: ${cleanTemplate}`);
}

// Restablecer solo la base ignorada y dedicada a pruebas; nunca tocar dev.db.
fs.copyFileSync(cleanTemplate, testDatabase);

const databaseUrl = `file:${testDatabase.replace(/\\/g, '/')}`;
const worker = `
  const { initializeDatabase } = require('./backend/db/bootstrap');
  const prisma = require('./backend/prismaClient');
  initializeDatabase()
    .then(() => prisma.$disconnect())
    .then(() => console.log('[OK] Base de pruebas aislada preparada en prisma/test.db.'))
    .catch(async (error) => {
      console.error('[ERROR] No se pudo preparar prisma/test.db:', error.message);
      await prisma.$disconnect().catch(() => {});
      process.exitCode = 1;
    });
`;

const result = spawnSync(process.execPath, ['-e', worker], {
  cwd: projectRoot,
  env: {
    ...process.env,
    NODE_ENV: 'production',
    DATABASE_URL: databaseUrl,
    SAE_DATA_DIR: prismaDirectory,
    ELECTRON_RUN_AS_NODE: '1',
    RESOURCES_PATH: path.join(projectRoot, 'prisma', '__test_without_packaged_migrations__'),
    JWT_SECRET: 'sae-test-only-jwt-secret',
    HMAC_SECRET: 'sae-test-only-hmac-secret',
  },
  stdio: 'inherit',
});

if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status || 1;
