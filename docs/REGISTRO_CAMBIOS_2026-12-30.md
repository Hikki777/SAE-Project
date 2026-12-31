# Registro de Cambios - 30 de diciembre de 2026

## Objetivo

Registrar las correcciones y mejoras realizadas durante la sesión de desarrollo, incluyendo Setup Wizard, imágenes, grados académicos, catálogo MINEDUC, jornadas, configuración académica posterior al setup y diagnóstico Prisma.

## 1. Error 500 en Setup Wizard por logo

### Problema

`POST /api/institucion/init` devolvía 500 cuando el logo institucional era `.ico`.

El log mostraba:

```text
Input buffer contains unsupported image format
Error guardando archivo local
```

La causa era que `sharp` no soporta ICO. El selector aceptaba `image/*`, por lo que `.ico` podía seleccionarse, pero `sharp` rechazaba el buffer.

### Corrección

- El selector del logo acepta PNG, JPG/JPEG, WEBP, GIF, SVG, AVIF e ICO.
- Los archivos `.ico` se convierten a PNG en el navegador antes de enviarlos.
- El archivo convertido se envía como `image/png`.
- El backend devuelve 400 claro cuando `sharp` rechaza una imagen real.
- El frontend muestra un mensaje indicando formatos compatibles.
- El `.jpg` del administrador ya estaba soportado.

### Validación

- Frontend compilado con `npm run build:frontend`.
- Backend `institucion.js` validado con `node --check`.
- No se ejecutó prueba runtime completa con un ICO real después de la conversión.

## 2. Grados académicos configurables por institución

### Modelo de grados

Se añadió a `Institucion`:

```text
grados_configurados String?
```

SQLite/Prisma 5.22 no admite `Json`, por lo que se almacena JSON serializado en texto.

### Setup Wizard

- Lista base de grados: primaria 1ro-6to, básicos 1ro-3ro y diversificado/carrera 4to-6to.
- Permite desmarcar grados base.
- Permite agregar grados personalizados.
- Ejemplos: primaria acelerada, básicos por madurez, bachillerato por madurez.

### Persistencia

- `POST /api/institucion/init` recibe `grados_configurados` como JSON.
- El backend guarda el JSON serializado en `Institucion.grados_configurados`.
- Alumnos existentes conservan su campo `Alumno.grado` como texto libre.

### Alumnos

- `AlumnosPanel` carga `grados_configurados` desde la institución.
- Si no existe configuración válida, usa la lista anterior por defecto.
- Los grados configurados aparecen como opciones en Nuevo/Editar Alumno.

### Migración

Se añadieron migraciones:

```text
prisma/migrations/20261230000000_add_academic_config/migration.sql
backend/prisma/migrations/20261230000000_add_academic_config/migration.sql
```

SQL:

```sql
ALTER TABLE "institucion" ADD COLUMN "grados_configurados" TEXT;
```

## 3. Catálogo oficial MINEDUC 2026

Se creó:

```text
frontend/src/data/carrerasMineduc.js
```

Contiene las 46 carreras del PDF `Listado-de-carreras.pdf`, año 2026, con:

- Nombre oficial.
- Duración.
- Acuerdo ministerial.

### Integración

- `AlumnosPanel` muestra las carreras oficiales como sugerencias en `Carrera` mediante `datalist`.
- El campo sigue permitiendo texto libre.
- Personal `curso` ofrece sugerencias combinadas de:
  - Grados configurados por la institución.
  - Carreras oficiales MINEDUC.
- Personal `curso` sigue siendo texto libre, múltiple y opcional.
- No se añadió campo `carrera` nuevo a Personal para evitar saturar información.

## 4. Jornadas configurables por institución

### Modelo de jornadas

Se añadió:

```text
model JornadaConfigurada {
  id             Int
  institucion_id Int
  nombre         String
  dias_activos   String
  modalidad      String
  activa         Boolean
  institucion    Institucion
}
```

`dias_activos` se guarda como JSON serializado porque SQLite/Prisma 5.22 no admite Json.

### Setup Wizard - jornadas

Predeterminados:

- Diario Matutina: lunes a viernes.
- Fin de Semana: sábado y domingo.

La institución puede:

- Modificar días activos.
- Eliminar jornadas.
- Agregar jornadas personalizadas.
- Crear jornadas como Semipresencial, Virtual, A distancia, Fin de Semana Sábado o Fin de Semana Domingo.
- Asignar días específicos a cada jornada.

### Persistencia de jornadas

- `POST /api/institucion/init` recibe `jornadas_configuradas`.
- El backend reemplaza jornadas existentes por las nuevas.
- Cada jornada guarda `nombre`, `dias_activos`, `modalidad` y `activa`.

### Migración de jornadas

Se añadieron migraciones:

```text
prisma/migrations/20261230000001_add_configured_jornadas/migration.sql
backend/prisma/migrations/20261230000001_add_configured_jornadas/migration.sql
```

La tabla creada es:

```text
jornadas_configuradas
```

### Asistencia

`GET /api/asistencias/ausentes` ahora:

- Carga jornadas configuradas.
- Obtiene el día de la fecha consultada.
- Omite una persona si su jornada no tiene actividad ese día.
- Usa días configurados por institución.

Compatibilidad para datos antiguos:

- Matutina, Vespertina, Nocturna y Diario: lunes a viernes.
- Fin de Semana: sábado y domingo.
- Fin de Semana Sábado: solo sábado.
- Fin de Semana Domingo: solo domingo.
- Jornada sin configuración: lunes a viernes.

## 5. Configuración Académica posterior al Setup

Se creó:

```text
frontend/src/components/settings/ConfiguracionAcademicaSettings.jsx
```

Se añadió la pestaña:

```text
Configuración → Configuración Académica
```

Desde esta pantalla se puede editar después del Setup:

- Grados base.
- Grados personalizados.
- Jornadas.
- Días activos.
- Nombre de jornada.
- Eliminar/agregar jornadas.

### Endpoints

```text
GET  /api/institucion/jornadas
PUT  /api/institucion/academic-config
```

`PUT /academic-config`:

- Guarda `grados_configurados`.
- Elimina jornadas anteriores de la institución.
- Crea jornadas válidas nuevas.
- Valida que jornadas tengan nombre y al menos un día activo.

### Limitación pendiente

La pantalla existe, pero una prueba runtime completa requiere:

- Migraciones aplicadas.
- Backend iniciado.
- Una institución existente.
- Usuario admin autenticado.
- Guardado y recarga de configuración.

## 6. Diagnóstico Prisma 7 en VS Code

### Resultado

El proyecto local usa:

```text
prisma 5.22.0
@prisma/client 5.22.0
```

El comando:

```powershell
npx --no-install prisma validate --schema=prisma/schema.prisma
```

devuelve:

```text
The schema at prisma\schema.prisma is valid
```

Por tanto, `datasource db { url = env("DATABASE_URL") }` sigue siendo válido para Prisma 5.22.

### Mensaje Prisma 7

```text
The datasource property `url` is no longer supported in schema files.
```

Este mensaje proviene probablemente del language server de la extensión:

```text
prisma.prisma@31.13.0
```

La extensión usa comportamiento de Prisma 7, mientras el proyecto usa Prisma 5.22.

### Acción recomendada

- No añadir `prisma.config.ts` todavía.
- No actualizar a Prisma 7 sin migración completa.
- Usar siempre:

```powershell
npx --no-install prisma validate --schema=prisma/schema.prisma
npx --no-install prisma generate --schema=prisma/schema.prisma
npx --no-install prisma migrate deploy --schema=prisma/schema.prisma
```

- Si el diagnóstico sigue apareciendo en VS Code:
  - Desactivar la extensión Prisma para pruebas.
  - O instalar una versión anterior de la extensión compatible con Prisma 5.
  - Excluir `backend/prisma-client` del análisis si la extensión diagnostica el schema generado.

## 7. Flujo recomendado de fork y desarrollo

### Fork

1. Abrir [SAE-Project](https://github.com/Hikki777/SAE-Project).
2. Pulsar Fork.
3. Clonar tu fork:

```powershell
git clone https://github.com/TU_USUARIO/SAE-Project.git
cd SAE-Project
```

1. Configurar upstream:

```powershell
git remote add upstream https://github.com/Hikki777/SAE-Project.git
git fetch upstream
```

### Instalar

```powershell
npm install
cd frontend
npm install
cd ..
npm run setup
```

`npm run setup`:

- Crea `.env` desde `.env.example` si existe.
- Instala dependencias raíz.
- Instala dependencias frontend.
- Genera Prisma Client.
- Ejecuta migraciones.
- Hace fallback a `db push` si migrate deploy falla.

### Volver a trabajar

```powershell
git switch main
git pull upstream main
npm install
cd frontend
npm install
cd ..
npx --no-install prisma generate --schema=prisma/schema.prisma
npx --no-install prisma migrate deploy --schema=prisma/schema.prisma
```

### Iniciar

```powershell
npm run dev
```

Backend + frontend web independiente.

```powershell
npm run electron:silent
```

Electron dev con consola visible del launcher.

```powershell
npm run electron
```

Electron dev mediante VBS oculto.

### Prueba limpia Electron dev

```powershell
Remove-Item "$env:APPDATA\SAE" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item .\prisma\dev.db -Force -ErrorAction SilentlyContinue
Remove-Item .\prisma\dev.db-shm -Force -ErrorAction SilentlyContinue
Remove-Item .\prisma\dev.db-wal -Force -ErrorAction SilentlyContinue
npm run electron:silent
```

Esto elimina sesión/setup AppData y DB dev del proyecto. Para conservar uploads/temp reales, renómbralos antes de la prueba.

## Validaciones realizadas

- Frontend compilado.
- Backend rutas principales con `node --check`.
- Prisma 5.22 schema válido.
- Prisma 5.22 client regenerado.
- Migraciones SQL revisadas.
- Configuración académica frontend compilada.
- No se hizo prueba runtime completa de migraciones/configuración académica en DB nueva.
