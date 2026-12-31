#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const schemaPath = path.join(projectRoot, 'prisma', 'schema.prisma');
const targetDb = path.join(projectRoot, 'build', 'temp_db', 'virgin.db');
const targetDir = path.dirname(targetDb);

fs.mkdirSync(targetDir, { recursive: true });
if (fs.existsSync(targetDb)) {
  fs.unlinkSync(targetDb);
}

const databaseUrl = `file:${targetDb.replace(/\\/g, '/')}`;
const prismaCli = path.join(projectRoot, 'node_modules', 'prisma', 'build', 'index.js');
const result = spawnSync(
  process.execPath,
  [
    prismaCli,
    'db',
    'push',
    `--schema=${schemaPath}`,
    '--skip-generate',
    '--accept-data-loss',
  ],
  {
    cwd: projectRoot,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
    },
    stdio: 'inherit',
  },
);

if (result.error) {
  throw result.error;
}

if (result.status !== 0) {
  throw new Error(`No se pudo crear la base virgen Stable Fresh (exit ${result.status})`);
}

if (!fs.existsSync(targetDb)) {
  throw new Error(`No se creó la base virgen Stable Fresh: ${targetDb}`);
}

console.log(`[OK] Base virgen Stable Fresh creada desde schema actual: ${targetDb}`);
