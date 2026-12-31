# SAE - Sistema de Administración Educativa

![Version](https://img.shields.io/badge/version-1.1.11-brightgreen.svg) ![Electron](https://img.shields.io/badge/Electron-v35-9FEAF9.svg) ![React](https://img.shields.io/badge/React-19-61DAFB.svg) ![Node](https://img.shields.io/badge/Node-18%2B-339933.svg) ![Status](https://img.shields.io/badge/Status-Stable-brightgreen.svg) ![License](https://img.shields.io/badge/License-GPL--3.0-blue.svg)

**Gestión Educativa Libre** para instituciones de Guatemala

> **✅ VERSIÓN ACTUAL 1.1.11**: Desarrollo activo con Setup Wizard, configuración académica, jornadas configurables y catálogo oficial MINEDUC.
> **⚠️ AVISO IMPORTANTE SOBRE MIGRACIÓN DE DATOS:** La versión 1.1.7 fue la última con soporte automático para reparar bases de datos de versiones obsoletas. A partir de la versión 1.1.8 en adelante, el sistema utiliza un nuevo esquema estable (Safe-Migrate) que protege los datos contra corrupción, pero ya no intentará rescatar esquemas incompatibles muy antiguos. Tus datos desde la 1.1.8 en adelante están garantizados para mantenerse íntegros en futuras actualizaciones.

---

## ✨ Características Principales

- **📱 Control de Asistencia QR:** Registro rápido de entrada/salida para alumnos y personal con detección de retardos
- **👥 Gestión Académica:** Expedientes digitales completos, generación de carnets y control de historial
- **🔄 Migración de Ciclo:** Automatización de promociones y graduaciones de fin de año con pre-visualización interactiva y segura
- **📊 Dashboard Interactivo:** Métricas en tiempo real sobre asistencia, puntualidad y ausentismo
- **📝 Justificaciones:** Módulo nativo para gestionar excusas y permisos (médicos, familiares)
- **🔒 Seguridad:** Roles de acceso (Admin/Operador), backups cifrados, rate limiting y validaciones
- **🚀 Rendimiento:** Code splitting, compresión gzip, caché en memoria
- **🖥️ Aplicación de Escritorio:** Experiencia nativa con Electron para Windows

---

## 🛠️ Requisitos para Desarrollo

- **Node.js:** v18.0.0 o superior
- **Git:** Para control de versiones
- **Sistema Operativo:** Windows 10/11 24H2+ (Recomendado), macOS o Linux
- **CPU:** Intel Core I5 2400+ / AMD Ryzen 5 2400G+
- **RAM:** 4 GB+
- **HDD/SSD:** 2 GB+

---

## 📋 Requisitos para Usuario Final

- **Sistema Operativo:** Windows 10 24H2 (64-bit) o superior
- **HDD/SSD:** 1 GB+ de espacio libre en disco
- **RAM:** 4 GB+ de RAM
- **CPU:** Intel Core I5 2400+ / AMD Ryzen 5 2400G+

---

## 📦 Instalación

### Para Usuarios Finales (Recomendado)

1. **Descargar instalador:**
   - Ir a [Releases en GitHub](https://github.com/Hikki777/SAE-Project/releases)
   - Descargar la última versión disponible del instalador `.exe`

2. **Ejecutar instalador:**
   - Doble click en el archivo descargado
   - Seguir instrucciones del asistente
   - Al finalizar, el sistema se abrirá automáticamente

3. **Configuración Inicial:**
   - El **Setup Wizard** se ejecutará la primera vez
   - Configurar datos de la institución
   - Crear usuario administrador
   - ¡Listo para usar!

### Para Desarrolladores

#### 1. Requisitos Previos

- **Git** ([Descargar](https://git-scm.com/downloads))
- **Node.js 18.x o superior** ([Descargar](https://nodejs.org/en/download))
- **npm** incluido con Node.js
- **Windows 10/11** recomendado para Electron/NSIS

#### 2. Hacer Fork y Clonar

1. Abre [SAE-Project](https://github.com/Hikki777/SAE-Project).
2. Pulsa **Fork**.
3. Clona tu fork:

```powershell
git clone https://github.com/TU_USUARIO/SAE-Project.git
cd SAE-Project
```

1. Configura el repositorio original como `upstream`:

```powershell
git remote add upstream https://github.com/Hikki777/SAE-Project.git
git fetch upstream
```

#### 3. Instalar y Configurar

```powershell
npm run setup
```

`npm run setup` instala dependencias raíz/frontend, crea `.env` desde `.env.example` si falta, genera Prisma Client y aplica migraciones.

También puedes ejecutar manualmente:

```powershell
npm install
cd frontend
npm install
cd ..
npx --no-install prisma generate --schema=prisma/schema.prisma
npx --no-install prisma migrate deploy --schema=prisma/schema.prisma
```

#### 4. Volver a Trabajar Después de Tiempo

```powershell
git switch main
git fetch upstream
git merge upstream/main
npm install
cd frontend
npm install
cd ..
npx --no-install prisma generate --schema=prisma/schema.prisma
npx --no-install prisma migrate deploy --schema=prisma/schema.prisma
```

Si trabajas en una rama propia:

```powershell
git switch -c feature/mi-cambio
```

#### 5. Iniciar Desarrollo

```powershell
npm run dev
```

Backend + frontend web independiente.

```powershell
npm run electron:silent
```

Electron dev con consola visible del launcher. Para usar el VBS oculto:

```powershell
npm run electron
```

La primera ejecución muestra Setup Wizard. Para prueba limpia Electron dev, elimina `%APPDATA%\SAE` y `prisma\dev.db` antes de iniciar.

---

## ▶️ Uso y Comandos

### Iniciar Desarrollo
Para levantar backend y frontend simultáneamente:
```bash
npm run dev
```

### Iniciar Aplicación de Escritorio
Para abrir la versión Electron:

**Windows**
Opción 1 (Sin ventanas - Recomendado):
1. Hacer doble clic en `start-sae.vbs`

Opción 2 (Desde terminal):
```bash
npm run electron
```

### Distribución y Lanzamiento (Generar Instalador)
Para generar el instalador de Windows (`.exe`) y subirlo automáticamente a GitHub:
```bash
npm run dist:publish
```
*Nota: Este comando generará el ejecutable y lo publicará en los Releases de GitHub con todos los metadatos necesarios (latest.yml) para que las actualizaciones automáticas funcionen correctamente.*

### Linux / macOS
```bash
npm run electron:silent
```

*Nota: Para detener la aplicación, simplemente cierra la ventana de Electron o presiona `Ctrl+C` en la terminal, si la dejaste abierta.*

### Build de Producción
```bash
npm run build:frontend
```

---

## 📂 Estructura de Carpetas

- `/backend`: Servidor API (Express), Base de Datos (Prisma + SQLite) y Lógica
- `/frontend`: Interfaz de Usuario (React + Vite + TailwindCSS)
- `/electron`: Configuraciones de la app de escritorio
- `/scripts`: Herramientas de automatización
- `/backups`: Almacenamiento local de respaldos (No se sube a Git)
- `/uploads`: Archivos multimedia de usuarios (No se sube a Git)

---

## 🔐 Seguridad

- ✅ Dependencias actualizadas (0 vulnerabilidades)
- ✅ Contraseñas hasheadas con bcrypt
- ✅ Rate limiting por tipo de endpoint
- ✅ Validación de email y contraseñas
- ✅ Compresión gzip para respuestas

---

## 🚀 Rendimiento

- ✅ Build de producción optimizado
- ✅ Code splitting estratégico
- ✅ Caché en memoria para datos institucionales
- ✅ Paginación en endpoints críticos

---

## 🤝 Contribución

1. Hacer Fork del repositorio
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la Licencia GPL v3.0 - ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 👨‍💻 Autor

**Kevin Pérez**  
SAE Project - Sistema de Administración Educativa  
Guatemala 🇬🇹

---

## 📝 Notas de la Versión 1.1.8

### 📱 Lector QR Móvil y HTTPS Local Autónomo
- ✅ **Sincronización en Tiempo Real Robustecida**: Al escanear una asistencia en el celular, el backend ahora emite de forma centralizada la actualización por WebSockets. Esto garantiza que la PC muestre la información al instante, incluso si el celular pierde conectividad temporal del socket.
- ✅ **Soporte de Cámara sin Servidores Externos (HTTPS)**: Implementación de la generación automática de certificados SSL locales. Se añade un nuevo panel explicativo con enlace de descarga directa del certificado (`/api/certs/download`) para instalar en Android, iOS o habilitar flags en Chrome sin configuraciones complejas en la red.
- ✅ **Lógica de Sonidos de Alta Fidelidad**: Remodelación acústica en `mobile-scanner.html` con reproducción de acordes (Do-Mi-Sol ascendente para éxitos, tonos graves descendentes para fallos y doble ping para duplicados/advertencias) idénticos al sistema de escritorio.
- ✅ **Reportes Premium en Móvil**: Integración nativa de generación y descarga de reportes diarios en formato PDF (utilizando la ventana de impresión nativa optimizada) y Excel (.xlsx usando SheetJS) en lugar de la anterior descarga simple en CSV.

Esta versión consolida los hotfixes previos en una base de código robusta, optimizada para entornos Windows con instalación de un solo clic y gestión automática de directorios en `%APPDATA%`.
