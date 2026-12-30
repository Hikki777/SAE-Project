# Análisis Técnico, Estado Actual y Evaluación de Migración — SAE

> **Sistema de Administración Educativa (`Hikki777/SAE-Project`)**  
> **Fecha de análisis:** 18 de diciembre de 2026  
> **Commit analizado:** `9688834` (`main` === `origin/main`)  
> **Último push en GitHub:** 30 de junio de 2026  
> **Versión en código (`package.json`):** `1.1.9` | **Última entrada en `CHANGELOG.md`:** `1.1.10`  
> **Último Release publicado en GitHub:** `1.1.9` (22 de mayo de 2026)

---

## 1. Resumen Ejecutivo

SAE es una aplicación de escritorio **offline-first** orientada a instituciones educativas de Guatemala para el control de asistencias por QR, expedientes digitales, justificaciones, migración de ciclo escolar, reportes PDF/Excel y escaneo móvil vía PWA en red local (HTTP/HTTPS).

El repositorio local está **totalmente sincronizado con `origin/main`** (0 commits adelante / 0 atrás) y contiene **~33,629 líneas de código fuente**, **90 endpoints Express** y **11 modelos SQLite/Prisma**. Sin embargo, el análisis detectó **un riesgo técnico crítico activo** (desalineación entre `prisma/schema.prisma` y el cliente generado en `backend/prisma-client/`) y un **release `v1.1.10` sin empaquetar ni publicar**.

Respecto a **migrar a Rust**: **sí es técnicamente viable y ofrece beneficios reales** (reducir el instalador de **~198 MB a ~8–20 MB**, bajar drásticamente RAM y eliminar `node.exe` embebido + OpenSSL externo + motor de Prisma), **pero no conviene hacer una reescritura total de golpe**. La mejor estrategia es estabilizar primero el código actual y, si se decide migrar, hacerlo de forma incremental con **Tauri v2** (manteniendo el frontend React 19 existente) o evaluar **Go + Wails v2** como alternativa de menor curva de aprendizaje y mejor soporte de Excel.

---

## 2. Estado Local vs. Repositorio en GitHub

| Aspecto | Local | GitHub (`Hikki777/SAE-Project`) | Estado |
| :--- | :--- | :--- | :--- |
| **Rama principal** | `main` (`9688834`) | `origin/main` (`9688834`) | ✅ Sincronizado (`0/0`) |
| **Working tree** | Limpio | — | ✅ Sin cambios sin confirmar |
| **Visibilidad** | — | Público (`0` stars, `0` forks) | ℹ️ Repo público |
| **Tags** | Faltaba `1.1.9` (descargado con `git fetch --tags`) | `v0.9.0-beta`, `v1.0.0`, `v1.0.1`, `v1.0.3`, `v1.0.8`, `V1.1.2`, `v1.1.6`, `1.1.9` | ⚠️ Nomenclatura inconsistente (`v`, `V`, sin prefijo) |
| **Último Release** | `release/SAE-1.1.9-Setup.exe` (197.8 MB, 21/05/2026) | `1.1.9` (`latest.yml`, `SAE-1.1.9-Setup.exe`) | ⚠️ `v1.1.10` sin tag, sin build ni Release |
| **Issues abiertos** | — | **2** abiertos (desde feb 2026, reportados en v1.0.8) | ⚠️ Requieren revisión/cierre |
| **Pull Requests abiertos** | — | **0** | ✅ Sin PRs pendientes |
| **Carpeta `release/` local** | **3.59 GB** (múltiples instaladores viejos v1.1.1–v1.1.9) | Ignorada en `.gitignore` | ℹ️ Limpieza local recomendada |

### Issues Abiertos en GitHub

| # | Título | Estado real frente al código actual |
| :--- | :--- | :--- |
| **#1** | Problema con el instalador (`Setup.exe`) — barra de progreso imprecisa | Parcial/totalmente atendido en **v1.1.7** (`oneClick: false` en `electron-builder` + limpieza de accesos directos en `build/installer.nsh`). Conviene verificar en Windows y cerrar. |
| **#2** | Diferencias de formato en los reportes PDF y XLSX | Resuelto en **v1.1.9** para `mobile-scanner.html` (reemplazó impresión/CSV por `jsPDF` + `ExcelJS`). Falta confirmar paridad exacta en los reportes de escritorio (`ReportesPanel.jsx` / backend). |

### Desincronización de Versiones Detectada

| Archivo | Versión declarada |
| :--- | :--- |
| `CHANGELOG.md` | `1.1.10` (30/06/2026) |
| `package.json` (raíz) | `1.1.9` |
| `frontend/package.json` | `1.1.9` |
| `README.md` | Mezcla `1.1.9` (badge/encabezado) y `1.1.8` (enlace `SAE-1.1.8-Setup.exe` y notas al pie) |
| `backend/config/version.json` | `1.1.3` (obsoleto) |
| `mobile-app/package.json` | `1.0.0` (experimental) |

---

## 3. Últimos Cambios Realizados

Resumen de los últimos 10 commits en `main`:

| Commit | Fecha / Versión | Cambios principales |
| :--- | :--- | :--- |
| `9688834` | 30/06/2026 (v1.1.10) | Actualiza `CHANGELOG.md` con las novedades de `v1.1.10`. |
| `cbe61e1` | 30/06/2026 (v1.1.10) | **Feature grande:** Importación masiva desde Excel (`backend/routes/importacion.js`, `frontend/src/components/ImportModal.jsx`, dependencia `xlsx`, hasta 500 alumnos / 200 personal con generación automática de carnet y QR); nuevo campo `fecha_nacimiento` en `Alumno` y `Personal`; nuevo endpoint `GET /api/dashboard/hoy` y ampliación de `Dashboard.jsx` (+318 líneas). **⚠️ Introdujo divergencia en `prisma/schema.prisma`.** |
| `82d36dd` | May 2026 (v1.1.9) | Incluye `*.html`, `manifest.json` y `sw.js` en `electron-builder` (`files` y `asarUnpack`) y agrega rutas Express para servir la PWA. |
| `084253d` | May 2026 (v1.1.9) | Reportes binarios exactos PDF/Excel (`jsPDF` + `ExcelJS`) desde `mobile-scanner.html` + bump de caché en `sw.js`. Tag `1.1.9` apunta aquí. |
| `720c22b` | May 2026 (v1.1.9) | PWA Offline completa para Mobile Scanner (`sw.js`, `manifest.json`, cola en IndexedDB) + URL dinámica para vinculación remota (Cloudflare/Tailscale) con puerto HTTPS `PORT + 1`. |
| `2d21b01` | May 2026 (v1.1.9) | Regeneración automática de todos los QRs en segundo plano al cambiar el logo institucional (`PUT /api/institucion`), refactorizando `regenerate-qrs.js` → `qrService.regenerarTodosLosQrs()`. |
| `b41ef5e` | May 2026 | Ajuste visual en barra superior de `mobile-scanner.html`. |
| `a96b03f` | May 2026 | Corrige lectura binaria / ruta de descarga del certificado SSL en Windows (`/api/certs/download`). |
| `e89e813` | 19/05/2026 (v1.1.8) | Servidor HTTPS local auto-firmado (`backend/utils/ssl.js`), descarga de certificado SSL, broadcast centralizado de asistencias vía WebSocket, acordes Web Audio en móvil y `oneClick: false` en NSIS. |
| `b3c92c0` | May 2026 (v1.1.6) | Parches de compatibilidad retroactiva para BDs legadas (marcados como **deprecated** a partir de v1.1.7). |

---

## 4. Stack Tecnológico

### Núcleo de Escritorio y Backend

| Capa | Tecnología | Versión / Detalles |
| :--- | :--- | :--- |
| **Contenedor Desktop** | Electron | `^35.7.5` (`electron-builder ^26.5.0`, `electron-updater ^6.7.3`, `electron-log ^5.4.3`) |
| **Empaquetado** | NSIS + Portable (`x64`) | Incluye `build/node.exe` embebido, `app.asar.unpacked`, `extraResources` |
| **Runtime Servidor** | Node.js (CommonJS) | `>= 18` (CI en `22.x`) |
| **Framework API** | Express | `^4.18.2` (90 endpoints en 18 archivos de rutas) |
| **Tiempo real** | Socket.IO | `^4.8.3` (namespaces `/client` y `/admin`) |
| **Base de datos** | SQLite (WAL) | Archivo local en `%APPDATA%\SAE\prisma\dev.db` |
| **ORM** | Prisma | `^5.22.0` (salida custom a `backend/prisma-client/`) |
| **Seguridad** | JWT, bcryptjs, Helmet, CORS, Rate Limit, Validator | `jsonwebtoken 9`, `bcryptjs 3`, `helmet 8`, `express-rate-limit 8`, `express-validator 7` |
| **Logging & Caché** | Pino + NodeCache | `pino 10`, `pino-http 11`, `node-cache 5` (TTL 10 min) |
| **Archivos & Imágenes** | Multer, Sharp, QRCode | `multer 2`, `sharp 0.32.6` (SVG→PNG), `qrcode 1.5.3` |
| **Documentos Backend** | PDFKit, SheetJS (`xlsx`), Archiver, extract-zip | `pdfkit 0.15`, `xlsx 0.18.5`, cifrado de backups **AES-256-GCM + scrypt** |

### Frontend, Móvil y Tooling

| Capa | Tecnología | Versión / Detalles |
| :--- | :--- | :--- |
| **UI Desktop** | React + Vite | `react ^19.1.1`, `vite ^7.2.4`, `react-router-dom ^7.9.5` (`HashRouter`) |
| **Estilos & Gráficos** | TailwindCSS, Framer Motion, Recharts, Lucide | `tailwindcss 3.4`, `framer-motion 12`, `recharts 3.5`, `lucide-react 0.552` |
| **Exportación Frontend** | jsPDF, AutoTable, ExcelJS | `jspdf 4`, `jspdf-autotable 5`, `exceljs 4.4` |
| **Escaneo QR / Offline** | qr-scanner, jsQR, @zxing, idb, vite-plugin-pwa | Soporte cámara web + cola offline en IndexedDB |
| **Scanner Móvil (activo)** | PWA standalone (`mobile-scanner.html`) | Servida por Express con `sw.js` + `manifest.json` + IndexedDB |
| **App Móvil (experimental)** | Expo / React Native | `expo ~52.0.0`, `react-native 0.76.9` (incompleta) |
| **Testing & CI** | Jest, Supertest, ESLint, GitHub Actions | `jest 30.2`, `supertest 7.1`, `ci.yml` (solo compila frontend) |

---

## 5. Cómo Funciona el Sistema Actualmente

### Arquitectura General

```mermaid
flowchart LR
  subgraph PC["PC Principal (Windows)"]
    EL["Electron Main (electron/main.js)"]
    UI["Frontend React 19 (Vite dist/)"]
    BE["Backend Express + Socket.IO (Puerto 5123 / dinámico)"]
    HTTPS["Servidor HTTPS Auto-firmado (Puerto + 1)"]
    DB[("SQLite (dev.db) + Prisma")]
    FS[("AppData/SAE: uploads, backups, certs, logs")]
  end

  subgraph LAN["Red Local / Túnel (Cloudflare / Tailscale)"]
    PWA["Mobile Scanner PWA (mobile-scanner.html + IndexedDB)"]
    CLI["Otros Equipos Cliente"]
  end

  EL -->|"Arranca con node.exe embebido"| BE
  EL -->|"Carga UI con ?apiPort="| UI
  UI -->|"REST API + JWT"| BE
  UI <-->|"Socket.IO /client y /admin"| BE
  BE --> HTTPS
  BE --> DB
  BE --> FS
  PWA -->|"HTTPS + Offline Sync"| HTTPS
  CLI -->|"REST + Socket.IO"| BE
```

### Flujo de Arranque en Producción (Electron)

1. `electron/main.js` fuerza `userData` a `%APPDATA%\SAE` y crea las carpetas necesarias (`prisma/`, `uploads/*`, `backups/`, `logs/`, `temp/`).
2. Ejecuta migración especulativa de carpetas antiguas (si no existe BD) y genera un **backup preventivo** (`_pre-update.db`).
3. Busca el puerto preferido **`5123`**; si está ocupado, solicita un puerto dinámico al sistema operativo.
4. Lanza `backend/server.js` usando `build/node.exe` embebido (o `process.execPath`), inyectando `SAE_DATA_DIR`, `DATABASE_URL` y el puerto real.
5. `backend/server.js`:
   - Genera o carga `%APPDATA%\SAE\.env` con secretos aleatorios (`JWT_SECRET`, `HMAC_SECRET`, `UPDATE_SECRET`).
   - Ejecuta `initializeDatabase()` (`backend/db/bootstrap.js`).
   - Verifica conexión a SQLite con Prisma.
   - Inicia servidor **HTTP** en `0.0.0.0:PORT`, **Socket.IO** (`/client` y `/admin`) y servidor **HTTPS** opcional en `0.0.0.0:(PORT + 1)` usando `openssl` si está disponible en Windows.
6. La ventana Electron carga `frontend/dist/index.html` con `?apiPort=PUERTO`. Si `institucion.inicializado` es `false`, abre el **Setup Wizard**; de lo contrario, el **Login**.
7. `electron-updater` consulta GitHub Releases (`latest.yml`) para actualizaciones OTA.

### Modelo de Datos (11 Tablas)

| Entidad | Propósito principal |
| :--- | :--- |
| `Institucion` | Nombre, logo (ruta/base64), horarios, margen de puntualidad, ciclo escolar, contadores de carnets, flag `inicializado`, `master_recovery_key`. |
| `Alumno` | Expediente estudiantil (`carnet`, grado, sección, carrera, especialidad, jornada, estado, `fecha_nacimiento`, baja, foto). |
| `Personal` | Docentes y administrativos (`carnet`, cargo, curso, grado guía, jornada, estado, `fecha_nacimiento`, foto). |
| `CodigoQr` | Token único y ruta PNG por alumno o personal, con estado `vigente`. |
| `Asistencia` | Eventos `entrada`/`salida` con timestamp, origen (`QR`/manual), dispositivo y `estado_puntualidad`. |
| `Excusa` | Justificaciones de ausencias (`pendiente` → `aprobada`/`rechazada`), motivo y documento adjunto. |
| `HistorialAcademico` | Registro por ciclo escolar y promoción/graduación de alumnos. |
| `Equipo` | Dispositivos en red local (`ip`, `mac_address`, `clave_seguridad`, `aprobado`, `ultima_conexion`). |
| `Usuario` | Cuentas de acceso (`username`, `email`, `hash_pass`, rol `admin` u `operador`). |
| `Auditoria` | Trazabilidad de acciones por entidad y usuario. |
| `DiagnosticResult` | Resultados de diagnóstico y reparaciones de integridad de BD/QR. |

### Módulos Funcionales

- **Setup Wizard & Auth:** Configuración inicial guiada, roles RBAC (`admin` / `operador`), JWT (8h), recuperación con llave maestra y sincronización horaria (con failover).
- **Dashboard & Métricas:** Estadísticas del día (`GET /api/dashboard/hoy`), puntualidad, ausentismo, gráficas Recharts y feed de asistencias en vivo.
- **Alumnos y Personal:** CRUD completo, captura de foto por webcam, avatares por género (`GenderAvatar`), carnets automáticos, códigos QR con logo institucional embebido (pipeline SVG → PNG con `sharp`) e **importación masiva Excel** (v1.1.10).
- **Asistencias & Scanner QR:** Lectura por cámara/lector físico o manual, validación de entrada sin salida previa, cálculo de retardos y broadcast en tiempo real vía Socket.IO.
- **Justificaciones (`Excusas`):** Flujo completo con adjuntos, revisión rápida e integración con el panel de ausencias.
- **Reportes:** Exportación en PDF y Excel tanto en PC como en el móvil.
- **Migración de Ciclo Escolar:** Previsualización interactiva (`ModalMigracionCiclo.jsx`) de promociones, graduandos y grados sin regla antes de avanzar el ciclo.
- **Backups Cifrados:** Exportación/restauración de ZIP (BD + `uploads/` + metadata) cifrado en streaming con **AES-256-GCM + scrypt**.
- **Equipos & Mobile Scanner PWA:** Aprobación de dispositivos LAN, vinculación por QR (local o URL de túnel Cloudflare/Tailscale), modo 100% offline con cola en IndexedDB y sincronización automática.

---

## 6. Pendientes, Riesgos y Deuda Técnica

### 🔴 Prioridad Crítica (Antes de publicar v1.1.10)

1. **Drift crítico de Prisma (`prisma/schema.prisma` vs. `backend/prisma-client/schema.prisma`):**
   - En el commit `cbe61e1`, `prisma/schema.prisma` quedó con modelos en plural snake_case (`model alumnos`, `model asistencias`, `model equipos`, etc.) sin `@@map(...)`, mientras que el cliente generado y **115+ llamadas en el código** (`backend/routes/`, `socketServer.js`) usan singular camelCase (`prisma.alumno`, `prisma.equipo`, `prisma.usuario`, `prisma.codigoQr`, `prisma.asistencia`).
   - **Riesgo:** La app funciona solo porque `backend/prisma-client/` aún conserva el cliente anterior. En cuanto alguien o CI ejecute `npx prisma generate`, **se romperá todo el backend**.
   - **Solución:** Restaurar `prisma/schema.prisma` a partir de `backend/prisma-client/schema.prisma` (verificando que incluya `fecha_nacimiento` en `Alumno` y `Personal`) y regenerar el cliente.

2. **Publicación pendiente de `v1.1.10`:**
   - Sincronizar versión a `1.1.10` en `package.json`, `frontend/package.json`, `backend/config/version.json` y `README.md`.
   - Ejecutar tests, compilar `SAE-1.1.10-Setup.exe` + `latest.yml`, crear tag `v1.1.10` y publicar Release en GitHub.
   - Estandarizar formato de tags (`vX.Y.Z`).

### 🟠 Prioridad Alta (Seguridad, Estabilidad e Issues)

3. **Secretos y empaquetado (`.env` en `extraResources`):** `package.json` incluye `{ "from": ".env", "to": ".env" }` dentro del instalador. Riesgo de filtrar valores locales de desarrollo en builds públicos.
4. **Fallback inseguro de JWT:** `backend/middlewares/auth.js` mantiene `'change_me_in_prod'` como valor por defecto (mitigado por el chequeo de `server.js`, pero conviene eliminar el fallback).
5. **Dependencia `xlsx` (`0.18.5`) desactualizada:** La versión en npm tiene CVEs conocidos (prototype pollution / ReDoS) y ya se usa `exceljs` en el frontend. Conviene unificar import/export sobre `exceljs` o usar la build oficial mantenida por SheetJS.
6. **Generación SSL dependiente de `openssl` externo:** `backend/utils/ssl.js` falla silenciosamente en PCs de usuarios finales sin Git for Windows u OpenSSL instalado. Reemplazar por generación nativa en JS (`node-forge` / `selfsigned`) o en Rust (`rcgen`) si se migra.
7. **Cerrar/verificar Issues #1 y #2 en GitHub** y validar paridad PDF vs. XLSX en escritorio.
8. **Rutas muertas en `backend/server.js`:** Los endpoints `/qr-mobile.html`, `/qr-mobile-con-logo.html`, `/imprimir-qr.html` y `/test-qr-display.html` apuntan a archivos inexistentes en la raíz.

### 🟡 Prioridad Media (Mantenibilidad y CI/CD)

9. **Componentes frontend monolíticos:** Varios archivos superan las 1,200 líneas:
   - `ConfiguracionPanel.jsx`: **3,134 líneas**
   - `AsistenciasPanel.jsx`: **1,926 líneas**
   - `PersonalPanel.jsx`: **1,841 líneas**
   - `AlumnosPanel.jsx`: **1,696 líneas**
   - `SetupWizard.jsx`: **1,603 líneas**
   - `Dashboard.jsx`: **1,596 líneas**
   - `JustificacionesPanel.jsx`: **1,201 líneas**
10. **CI/CD incompleto (`.github/workflows/ci.yml`):** Solo ejecuta build del frontend; no corre los 8 archivos de pruebas Jest de `backend/__tests__/`, usa `--legacy-peer-deps` y tiene `continue-on-error: true` en Prisma generate y ESLint.
11. **Definir futuro de `mobile-app/` (Expo):** Tiene copy residual erróneo (*"seguridad médica"* en `App.js:332`), `loadSounds()` vacío y envía `carnet` crudo sin parsear el JSON de QR. En la práctica ya fue superada por `mobile-scanner.html` PWA; decidir si archivarla o retomarla.
12. **Limpieza de archivos temporales en Git y disco:** Quitar del repo scripts de depuración (`backend/del_dups.js`, `fix2_dates.js`, `fix3_dates.js`, `script.js`, `test_db.js`, `test_db2.js`, `scratch/*.js`) y limpiar instaladores antiguos en `release/` local (3.59 GB).

### 🟢 Roadmap de Producto (según `docs/ESTADO_DEL_PROYECTO.md`)

- **v1.2.0:** Búsqueda global instantánea, constructor de reportes dinámicos y temas dinámicos institucionales.
- **v2.0.0:** Arquitectura multi-sede con PostgreSQL, portal web para padres de familia y app móvil con notificaciones push.

---

## 7. ¿Es Viable Migrar SAE a Rust?

### Veredicto Directo

- **¿Es técnicamente viable?** **Sí, totalmente.** SAE tiene el perfil ideal para Rust en escritorio: base de datos embebida SQLite, servidor LAN HTTP/HTTPS local, tiempo real por WebSockets, generación de QR, cifrado de backups y distribución Windows para equipos con pocos recursos.
- **¿Conviene reescribirlo completo ahora mismo?** **No.** Hacer un *big-bang rewrite* de 90 endpoints, reportes, backups, migraciones de ciclo y UI en solitario tomaría **3 a 6+ meses** sin aportar nuevas funciones al usuario final, y mantendría el riesgo actual sin resolver.
- **¿Qué sí conviene con Rust?** Una migración **incremental con Tauri v2**, conservando el **frontend React 19 + Vite** (no hace falta reescribir la interfaz).

### Ventajas y Fricciones Reales de Rust en SAE

| Ventajas concretas | Fricciones / Costos reales |
| :--- | :--- |
| **Instalador:** baja de **~198 MB** (Electron + `node.exe` + `node_modules`) a **~8–20 MB**. | **Tiempo de migración:** curva de aprendizaje de Rust (borrow checker, async con Tokio) + reescribir 90 rutas y lógica de negocio. |
| **RAM y arranque:** de ~300–500 MB a **~40–80 MB**, ideal para PCs escolares modestas. | **Reportes PDF:** no hay equivalente directo tan cómodo como `pdfkit`/`jsPDF`; requiere `typst`, `printpdf` o dejar generación PDF/XLSX en el frontend React. |
| **Binario único:** elimina `node.exe`, `asarUnpack`, DLL de Prisma y conflictos de dependencias nativas (`sharp`). | **Socket.IO:** migrar a WebSockets nativos (`tokio-tungstenite`) o depender de `socketioxide`. |
| **TLS/HTTPS integrado:** `rcgen` genera certificados auto-firmados en puro Rust **sin necesitar OpenSSL/Git en Windows**. | **Compilación lenta** en desarrollo comparada con Node/Go y menor velocidad para prototipar cambios CRUD. |
| **Seguridad de memoria y tipos:** elimina bugs como los fallos de drift de esquemas y errores en tiempo de ejecución. | **Pruebas y auto-updater:** rehacer pipeline de tests y configurar `tauri-plugin-updater` + firma/releases. |

### Mapeo de Equivalentes si se Migra a Rust (Tauri v2)

| Componente actual | Equivalente recomendado en Rust |
| :--- | :--- |
| Electron 35 + `electron-updater` | **Tauri v2** + `tauri-plugin-updater` (WebView2 nativo en Windows) |
| Express 4 | **Axum** (`tokio` + `tower-http`) |
| Prisma 5 + SQLite | **SQLx** (queries verificadas en compilación) o **SeaORM** |
| Socket.IO | **WebSockets nativos** en Axum (`axum::extract::ws`) o **`socketioxide`** |
| OpenSSL externo (`ssl.js`) | **`rcgen`** + **`rustls`** / `axum-server` |
| `qrcode` + `sharp` | **`qrcode`** + **`image`** (o `resvg`) |
| `xlsx` (import/export) | **`calamine`** (lectura `.xlsx`/`.xls`) + **`rust_xlsxwriter`** (escritura) |
| `pdfkit` / `jsPDF` | Mantener **`jsPDF` en React** o integrar **`typst`** |
| Backups AES-256-GCM + ZIP | **`aes-gcm`** + **`scrypt`** + **`zip`** |
| `bcryptjs` + `jsonwebtoken` | **`argon2`** o **`bcrypt`** + **`jsonwebtoken`** |
| `pino` | **`tracing`** + **`tracing-subscriber`** |

---

## 8. Comparativa de Alternativas de Stack

| Opción | Tamaño instalador est. | RAM est. | Esfuerzo migración | Curva aprendizaje | Idoneidad para SAE (dev solo, Windows, offline) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. Mantener stack actual + refactor** (Electron + Node + Express + React) | ~180–200 MB | 300–500 MB | **Bajo** (1–3 sem.) | Nula | ⭐⭐⭐⭐ Muy recomendable **a corto plazo** (corregir Prisma, `xlsx`, SSL, modularizar UI y CI). |
| **2. Tauri v2 (shell) + Node sidecar → migrar rutas a Rust gradualmente** | ~90 MB → ~15 MB | Medio → Bajo | **Medio** (progresivo) | Media | ⭐⭐⭐⭐⭐ **Mejor camino hacia Rust** sin detener el producto. |
| **3. Rewrite completo a Rust (Tauri v2 + Axum + SQLx + React)** | **~8–20 MB** | **40–80 MB** | **Alto** (3–6+ meses) | Alta | ⭐⭐⭐ Excelente producto final, alto costo de oportunidad hoy. |
| **4. Go + Wails v2 (Chi/Fiber + SQLite + `excelize` + React)** | **~15–25 MB** | **50–100 MB** | **Medio** (6–10 sem.) | Baja | ⭐⭐⭐⭐⭐ **Mejor alternativa pragmática a Rust**: binario único, compila rápido, `crypto/tls` nativo y **`excelize`** es superior para Excel. |
| **5. C# / .NET 9 (ASP.NET Core + WebView2/Photino + EF Core/Dapper)** | ~45–90 MB *(o ~5 MB con runtime)* | 80–150 MB | **Medio-Alto** | Media | ⭐⭐⭐⭐ Excelente soporte nativo Windows, **QuestPDF** y **ClosedXML** de primer nivel para reportes. |
| **6. TypeScript + Bun + Hono + Drizzle (con Tauri o Electron)** | ~60–90 MB (Bun) | 120–250 MB | **Bajo-Medio** (3–6 sem.) | Muy baja | ⭐⭐⭐⭐ Aprovecha el JS actual, añade tipado estricto y elimina Prisma por Drizzle + `bun:sqlite`. |
| **7. Migración a Cloud / SaaS** (PostgreSQL + Next.js/NestJS + PWA) | N/A (Web) | N/A | **Alto** | Media | ⭐⭐ Solo si el producto pivota a v2.0.0 multi-sede con internet garantizado (rompe el principio *offline-first* actual). |

### Recomendación Final Práctica

1. **Inmediato (1–2 semanas):** Arreglar el drift de `prisma/schema.prisma`, unificar versiones, sacar `.env` de `extraResources`, reemplazar `xlsx` y `openssl` externo, ejecutar tests en CI, cerrar/validar Issues #1 y #2, y publicar **`v1.1.10`**.
2. **Corto-mediano plazo (si quieres optimizar tamaño/rendimiento sin arriesgar estabilidad):**
   - Si tu objetivo es **aprender Rust** y lograr el ejecutable más liviano posible: **Tauri v2 + Rust (Axum + SQLx)** manteniendo **React 19** (empezando por el shell Tauri o por módulos críticos como HTTPS, QR y backups).
   - Si tu objetivo es **productividad y mantenimiento rápido** con casi todos los beneficios nativos de Rust (binario pequeño, poca RAM, TLS nativo, cero dependencias externas): **Go + Wails v2 + SQLite + `excelize`**, manteniendo **React 19**.
   - Si prefieres **máxima velocidad de transición** reutilizando todo tu código JavaScript: **TypeScript + Drizzle ORM** (eliminando el motor de Prisma) y empaquetado con **Tauri v2 + Node/Bun sidecar**.

---

*Documento generado para consulta técnica posterior a partir del estado del repositorio local y GitHub al 18 de diciembre de 2026.*
