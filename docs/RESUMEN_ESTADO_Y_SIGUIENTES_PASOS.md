# SAE — Resumen de estado y siguientes pasos

**Actualizado:** 18 de diciembre de 2026  
**Versión de desarrollo:** 1.1.11  
**Rama:** `main`  
**Base al iniciar el trabajo:** `9688834`  
**Estado:** cambios locales sin commit; conservar los cambios y el documento de análisis preexistente.

## Acciones completadas en esta etapa

- Se retiró `.env` de `extraResources` para que el archivo local no vuelva a copiarse al crear un instalador nuevo.
- Se encontró una copia anterior de `.env` en `release/win-unpacked/resources/.env`. No se distribuyeron ni inspeccionaron sus valores. Los artefactos antiguos de `release/` no se deben publicar; hay que volver a generarlos con la configuración corregida.
- El desinstalador ahora cierra el ejecutable SAE con su nombre real y ya no termina procesos Node de otros programas.
- Se eliminaron claves de reserva conocidas de JWT y HMAC. La validación HMAC del QR compara firmas con `timingSafeEqual`.
- Se alinearon los manifiestos y lockfiles raíz y frontend, además de `backend/config/version.json`, a `1.1.11`. Esta es una versión de desarrollo, no una publicación.
- Se dividió `ConfiguracionPanel.jsx` en la pantalla principal y los módulos `InstitucionSettings`, `UsuarioSettings`, `EquipoSettings`, `ControlAcademicoSettings`, `SistemaSettings`, `SettingsSidebar` y `UserPhoto` bajo `frontend/src/components/settings/`. El archivo principal pasó de unas 2,965 a 873 líneas; ahora coordina navegación, carga y guardado, y cada sección vive en su propio módulo.
- Se reemplazaron 179 pictogramas en scripts de consola por etiquetas legibles y se amplió el validador para recorrer las subcarpetas de scripts.
- Se añadió `setup-test-db.js`: cada ejecución de las pruebas parte de una copia de `build/temp_db/virgin.db` en `prisma/test.db`, aplica reparaciones y evita alterar la base de desarrollo.
- Se corrigió la inicialización del servidor al importarlo desde pruebas y el generador del ID de solicitudes del logger CommonJS.
- Se alinearon varios tests con los contratos actuales de autenticación, carnet, validación y salud. Resultado de la suite completa: **8 suites aprobadas, 96 pruebas aprobadas**.
- Corregidas tres llamadas del panel de personal a `axios` no definido, cambiándolas al cliente HTTP compartido. Se retiraron también condiciones constantes y escapes innecesarios de la pantalla de asistencias.
- El build de producción del frontend terminó correctamente con Vite. El lint de las pantallas modificadas no encontró errores; quedan avisos de dependencias de hooks que requieren una revisión funcional antes de cambiarlos.
- El lint completo del frontend sigue reportando errores preexistentes y repartidos por otras pantallas; no se considera una validación global limpia.
- Se añadió el registro de cambios a `CHANGELOG.md`.

## Revisión que sigue vigente

- `npm audit` (18-12-2026): raíz 72 avisos (5 críticos, 27 altos, 39 moderados, 1 bajo); frontend 37 (2 críticos, 17 altos, 17 moderados, 1 bajo); móvil 59 (3 críticos, 18 altos, 37 moderados, 1 bajo). Los conteos se superponen. No se aplicaron actualizaciones automáticas; `xlsx` no tenía corrección disponible en el informe.
- `prisma/schema.prisma` y `backend/prisma-client/schema.prisma` difieren sustancialmente. No regenerar el cliente ni aplicar migraciones hasta definir una fuente oficial y revisar la compatibilidad con el código y las bases existentes.
- El servidor escucha en `0.0.0.0` y CORS acepta direcciones LAN. El modo individual debería limitarse a `localhost`; LAN requiere activación explícita y controles adicionales.
- El CI permite que algunos pasos de Prisma y ESLint fallen sin bloquear el build, y no valida el paquete completo de Windows.
- El desinstalador todavía permite borrar datos si la persona confirma expresamente. La opción predeterminada conserva los datos; probar ambas rutas con una instalación de prueba antes de distribuir.
- Hay otras pantallas largas (asistencias, personal, alumnos, setup, dashboard y justificaciones). Continuar el refactor por áreas pequeñas.

## Datos y artefactos locales preservados

- `release/`: aproximadamente 3.6 GB de instaladores y archivos generados; algunos pueden contener la copia antigua de `.env`.
- `uploads/`: aproximadamente 29 MB de fotos y documentos locales.
- `backups/`: aproximadamente 7 MB de respaldos.
- `temp/`: aproximadamente 33 MB de archivos temporales.
- `docs/ANALISIS_ESTADO_Y_MIGRACION_SAE.md` estaba sin seguimiento antes de este trabajo y se conserva sin cambios.

No se borraron datos ni artefactos ni se ejecutó el instalador. Antes de publicar: revisar/actualizar dependencias de forma controlada, resolver el desfase de Prisma, reconstruir instaladores y probar instalación, actualización, respaldo/restauración y desinstalación. La compilación frontend y las pruebas automatizadas pasan, pero no bastan para garantizar funcionamiento en producción: falta validación manual del paquete Windows y del flujo completo con datos de prueba.

## Cierre de trabajo — 18 de diciembre de 2026

- **Pruebas backend:** `npm test -- --runInBand --silent --coverage=false` — 8 suites y 96 pruebas aprobadas. Jest avisa que fuerza el cierre al final porque quedan manejadores abiertos; localizar y cerrar esos recursos queda como tarea de depuración.
- **Compilación frontend:** `npm run build` — completada correctamente con Vite (3,122 módulos). Permanece un aviso de datos de compatibilidad Browserslist desactualizados.
- **Lint focalizado:** `PersonalPanel.jsx`, `AsistenciasPanel.jsx`, `ConfiguracionPanel.jsx` y `settings/` — 0 errores; 7 avisos de hooks en `PersonalPanel` y `AsistenciasPanel`.
- **Depuraciones funcionales:** se reemplazaron las tres llamadas a `axios` no definido en la pantalla de personal por el cliente HTTP compartido. En asistencias se eliminaron una condición siempre verdadera y escapes innecesarios.
- **Integridad del cambio:** `git diff --check` sin errores de espacios al cierre. Los avisos restantes de conversión LF/CRLF son informativos.
- **Estado para la siguiente sesión:** el usuario hará pruebas manuales para encontrar anomalías. Registrar cada caso con pasos de reproducción y resultado esperado/obtenido. No se probó el instalador ni se publicó o confirmó (commit) el trabajo.

## Cierre de trabajo — 29 de diciembre de 2026

- **Corrección de detección y visualización de ausentes:**
  - En `backend/routes/asistencias.js`, `GET /api/asistencias/ausentes` ya no retorna `total: 0, ausentes: []` cuando `asistenciasDelDia.length === 0`; ahora evalúa siempre a los alumnos y personal activos faltantes e incluye `sinAsistenciasRegistradas`. Además, `GET /api/asistencias` y `/ausentes` parsean y devuelven la fecha `YYYY-MM-DD` en hora local para evitar desfases UTC después de las 18:00 (`UTC-6`).
  - En `frontend/src/components/AsistenciasPanel.jsx`, se agregaron `getLocalDateString()` y `calcularAusentesLocales()` para separar `alumno_id` de `personal_id` (eliminando la colisión de IDs en la tarjeta de contador, la tabla `mostrarAusentes` y el modal `showAusentesModal`) y unificar la fecha local en `excusasAPI.list` y `handleFinalizarTomaAsistencias`.
- **Pruebas funcionales y verificación:**
  - Se añadieron 2 pruebas de integración en `backend/__tests__/asistencias-integration.test.js` (`15/15` aprobadas en `npm run test:integration`).
  - **Suite completa backend:** `npm test -- --runInBand --silent --coverage=false` — **8 suites y 98 pruebas aprobadas**.
  - **Lint focalizado (`AsistenciasPanel.jsx`):** 0 errores (5 avisos preexistentes de `react-hooks/exhaustive-deps`).
  - **Build frontend (`npm run build`):** completado correctamente con Vite.
- **Auditoría integral y limpieza ASCII:**
  - Restaurado `DirectorModal` en `frontend/src/components/settings/DirectorModal.jsx` e importado en `ConfiguracionPanel.jsx`; verificado que no faltan componentes JSX en `frontend/src/**/*.jsx`.
  - Declarada `__APP_VERSION__` en `frontend/eslint.config.js` y corregido `no-case-declarations` en `JustificacionesPanel.jsx`.
  - Eliminados 4,243 símbolos pictográficos/no-ASCII en 28 archivos de `backend/`, `electron/` y `scripts/` (`npm run validate:emojis` pasa en 96 archivos).
  - Sincronizado `prisma/schema.prisma` con `backend/prisma-client/schema.prisma` (`npx prisma validate` válido).
  - **Dashboard y limpieza de artefactos:** unificados los conteos activos en `Dashboard.jsx` sin llamadas duplicadas a `alumnos`/`docentes`, corregida la fecha local en `backend/routes/dashboard.js` y eliminado código muerto (`tasaAsistencia`, import `client`). Eliminados `release/`, `temp/`, `coverage/`, `scratch/`, `dummy.png` y `release_v1.1.9.md` conservando código y BDs.
  - **Optimización y limpieza integral:** eliminados los 7 scripts sueltos de `backend/`, las 4 rutas HTML muertas de `backend/server.js`, `app.json`/`eas.json` de raíz, peticiones redundantes en `ReportesPanel.jsx` y `JustificacionesPanel.jsx`, bloques `catch` vacíos y variables sin usar en `frontend/src/`. Resultado: **0 errores en ESLint global de frontend**, **8 suites / 98 pruebas aprobadas** en backend y `npm run validate:emojis` limpio (89 archivos).
