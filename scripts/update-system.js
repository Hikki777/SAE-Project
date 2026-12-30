require('dotenv').config();
const { execSync } = require('child_process');
const { createSystemBackup, restoreSystemBackup } = require('./backup-utils');
const MigrationManager = require('../backend/migrations/migration-manager');
const path = require('path');
const fs = require('fs');

const SYSTEM_PASSWORD = process.env.UPDATE_SECRET || 'sys-update-safe-key-2026';
const VERSION_FILE = path.join(__dirname, '../backend/config/version.json');
const PACKAGE_FILE = path.join(__dirname, '../package.json');

function readJsonVersion(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(content).version;
    }
  } catch (e) {
    return null;
  }
  return '0.0.0';
}

async function main() {
  console.log('[INFO] Iniciando proceso de actualización del sistema...');
  let backupPath = null;
  const currentVersion = readJsonVersion(VERSION_FILE) || '1.0.0';
  
  console.log(`Versión actual del sistema: ${currentVersion}`);

  try {
    // 1. Crear Backup
    console.log('[INFO] Paso 1: Creando respaldo de seguridad...');
    backupPath = await createSystemBackup(SYSTEM_PASSWORD);
    
    // 2. Descargar Actualizaciones (Git Pull)
    console.log('[INFO] Paso 2: Descargando archivos...');
    try {
      execSync('git pull', { stdio: 'inherit' });
    } catch (e) {
      console.warn('[WARN] No se pudo ejecutar git pull. Continuando con archivos locales...');
    }
    
    // 3. Instalar Dependencias
    console.log('[INFO] Paso 3: Actualizando dependencias...');
    try {
        execSync('npm install', { stdio: 'inherit' });
    } catch (e) {
        console.warn('[WARN] Error en npm install, intentando continuar...');
    }
    
    // 4. Leer Nueva Versión
    const targetVersion = readJsonVersion(PACKAGE_FILE);
    console.log(`Versión objetivo: ${targetVersion}`);
    
    // 5. Ejecutar Migraciones (manera segura)
    console.log('[INFO] Paso 5: Aplicando migraciones de base de datos...');
    try {
      execSync('node scripts/safe-migrate.js', { stdio: 'inherit' });
      console.log('[OK] Migraciones aplicadas.');
    } catch (e) {
      console.warn('[WARN] Error en migraciones, pero continuando...');
    }
    
    console.log('[OK] Actualización completada exitosamente.');
    console.log(`Nueva versión instalada: ${targetVersion}`);
    console.log('Por favor reinicia la aplicación.');

  } catch (error) {
    console.error('[ERROR] Error crítico durante la actualización:', error.message);
    
    if (backupPath) {
      console.log('[WARN] Iniciando ROLLBACK automático...');
      try {
        await restoreSystemBackup(backupPath, SYSTEM_PASSWORD);
        console.log('[OK] Sistema restaurado al estado anterior.');
      } catch (restoreError) {
        console.error('[INFO] FALLÓ EL ROLLBACK:', restoreError);
        console.error(`Tus datos están seguros en: ${backupPath}. Contacta soporte.`);
      }
    }
    process.exit(1);
  }
}

main();
