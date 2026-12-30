const fs = require('fs-extra');
const path = require('path');

/**
 * Script para limpiar archivos antiguos de uploads
 * Elimina QRs, fotos de perfil, logos, etc.
 */

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

async function cleanUploads() {
  console.log('[INFO] Iniciando limpieza de archivos antiguos...\n');

  const directories = [
    'alumnos',
    'docentes',
    'personal',
    'qrs',
    'logos',
    'usuarios',
    'documentos'
  ];

  let totalDeleted = 0;

  for (const dir of directories) {
    const dirPath = path.join(UPLOADS_DIR, dir);
    
    try {
      // Verificar si el directorio existe
      if (await fs.pathExists(dirPath)) {
        // Leer archivos en el directorio
        const files = await fs.readdir(dirPath);
        
        if (files.length > 0) {
          console.log(`[INFO] ${dir}/`);
          
          // Eliminar cada archivo
          for (const file of files) {
            const filePath = path.join(dirPath, file);
            const stats = await fs.stat(filePath);
            
            if (stats.isFile()) {
              await fs.remove(filePath);
              console.log(`   [ERROR] Eliminado: ${file}`);
              totalDeleted++;
            }
          }
          
          console.log('');
        } else {
          console.log(`[INFO] ${dir}/ - Ya está vacío [OK]\n`);
        }
      } else {
        console.log(`[INFO] ${dir}/ - No existe (se creará al usarse) [OK]\n`);
      }
    } catch (error) {
      console.error(`[ERROR] Error procesando ${dir}:`, error.message);
    }
  }

  console.log('='.repeat(50));
  console.log(`[OK] Limpieza completada!`);
  console.log(`[INFO] Total de archivos eliminados: ${totalDeleted}`);
  console.log('='.repeat(50));
  console.log('\n[INFO] Los directorios se mantienen para uso futuro.');
  console.log('[INFO] Al agregar nuevos alumnos/personal, se crearán nuevos archivos.\n');
}

// Ejecutar limpieza
cleanUploads()
  .then(() => {
    console.log('[OK] Script finalizado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('[ERROR] Error en el script:', error);
    process.exit(1);
  });
