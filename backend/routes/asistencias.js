const express = require('express');
const prisma = require('../prismaClient');
const { verifyJWT } = require('../middlewares/auth');
const { qrScanLimiter } = require('../middlewares/rateLimiter');
const { logger } = require('../utils/logger');
const { cacheMiddleware, invalidateCacheMiddleware } = require('../middlewares/cache');

const router = express.Router();

// Aplicar autenticación a todas las rutas
router.use(verifyJWT);

/**
 * POST /api/asistencias
 * Registrar una asistencia (entrada o salida)
 */
router.post('/', invalidateCacheMiddleware('/api/asistencias'), async (req, res) => {
  try {
    const { alumno_id, personal_id, tipo_evento, origen, dispositivo, observaciones, timestamp } = req.body;

    logger.info({ alumno_id, personal_id, tipo_evento, origen }, '[REQUEST] Backend recibió registro de asistencia');

    // Validar que al menos uno de los IDs esté presente y tenga valor
    const hasAlumnoId = alumno_id !== undefined && alumno_id !== null && alumno_id !== '';
    const hasPersonalId = personal_id !== undefined && personal_id !== null && personal_id !== '';

    if (!hasAlumnoId && !hasPersonalId) {
      logger.error({ alumno_id, personal_id }, '[ERROR] ERROR: No hay alumno_id ni personal_id válidos');
      return res.status(400).json({
        error: 'NUEVO ERROR: Debe proporcionar alumno_id o personal_id'
      });
    }

    if (!tipo_evento) {
      logger.error({ tipo_evento }, '[ERROR] ERROR: No hay tipo_evento');
      return res.status(400).json({
        error: 'NUEVO ERROR: Falta tipo_evento'
      });
    }

    if (!['entrada', 'salida'].includes(tipo_evento)) {
      return res.status(400).json({
        error: 'tipo_evento debe ser "entrada" o "salida"'
      });
    }

    // Verificar que la persona existe
    let persona = null;
    let persona_tipo = null;
    
    if (hasAlumnoId) {
      persona = await prisma.alumno.findUnique({
        where: { id: parseInt(alumno_id) }
      });
      persona_tipo = 'alumno';
      if (!persona) {
        return res.status(404).json({ error: 'Alumno no encontrado' });
      }
    } else if (hasPersonalId) {
      persona = await prisma.personal.findUnique({
        where: { id: parseInt(personal_id) }
      });
      persona_tipo = 'personal';
      if (!persona) {
        return res.status(404).json({ error: 'Personal no encontrado' });
      }
    }

    // Usar timestamp proporcionado o fecha actual
    const fechaAsistencia = timestamp ? new Date(timestamp) : new Date();

    // ===== VALIDACIÓN DE DUPLICADOS =====
    // VALIDACION ESTRICTA: Solo 1 Entrada y 1 Salida por día
    // (Bloquea múltiples entradas o salidas, incluso si no son consecutivas)
    
    const hoyInicio = new Date(fechaAsistencia);
    hoyInicio.setHours(0, 0, 0, 0);
    const hoyFin = new Date(fechaAsistencia);
    hoyFin.setHours(23, 59, 59, 999);

    const registroExistente = await prisma.asistencia.findFirst({
      where: {
        AND: [
          hasAlumnoId ? { alumno_id: parseInt(alumno_id) } : { personal_id: parseInt(personal_id) },
          { tipo_evento }, // Buscar registro del MISMO tipo
          {
            timestamp: {
              gte: hoyInicio,
              lte: hoyFin
            }
          }
        ]
      }
    });

    // Permitir si es corrección de 'Sin Salida'
    const isCorrection = origen === 'Manual - Sin Salida';

    if (!isCorrection && registroExistente) {
      logger.warn({ 
        personaId: hasAlumnoId ? alumno_id : personal_id,
        personaTipo: persona_tipo,
        tipoEvento: tipo_evento,
        registroExistenteId: registroExistente.id
      }, '[WARN] Intento de registro duplicado (Estricto) detectado');
      
      return res.status(409).json({
        error: `Ya existe un registro de ${tipo_evento} para esta persona hoy. (Política de Un Registro Diario)`,
        registroExistente: {
          id: registroExistente.id,
          timestamp: registroExistente.timestamp,
          hora: registroExistente.timestamp.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })
        }
      });
    }
    // ===== FIN VALIDACIÓN DE DUPLICADOS =====

    // Calcular estado de puntualidad (solo para entradas)
    let estado_puntualidad = null;
    if (tipo_evento === 'entrada') {
      const institucion = await prisma.institucion.findFirst();
      if (institucion?.horario_inicio) {
        const [horaInicio, minInicio] = institucion.horario_inicio.split(':').map(Number);
        const horarioInicio = new Date(fechaAsistencia);
        horarioInicio.setHours(horaInicio, minInicio, 0, 0);
        
        const margen = institucion.margen_puntualidad_min || 5;
        const horarioConMargen = new Date(horarioInicio.getTime() + margen * 60000);

        if (fechaAsistencia <= horarioConMargen) {
          estado_puntualidad = 'puntual';
        } else {
          estado_puntualidad = 'tarde';
        }
      }
    }

    const asistencia = await prisma.asistencia.create({
      data: {
        persona_tipo,
        alumno_id: hasAlumnoId ? parseInt(alumno_id) : null,
        personal_id: hasPersonalId ? parseInt(personal_id) : null,
        tipo_evento,
        timestamp: fechaAsistencia,
        origen: origen || 'Manual',
        dispositivo: dispositivo || null,
        estado_puntualidad,
        observaciones: observaciones || null
      },
      include: {
        alumno: true,
        personal: true
      }
    });

    logger.info({ tipo_evento, carnet: persona.carnet, persona_tipo }, `[OK] Asistencia registrada: ${tipo_evento}`);

    // Notificar en tiempo real a la PC y todos los clientes conectados vía WebSocket
    // IMPORTANTE: Emitir desde el SERVIDOR garantiza que la notificación llegue
    // incluso si el socket del celular se desconectó momentáneamente.
    try {
      const io = req.app.get('io');
      if (io && io.broadcastDataChange) {
        io.broadcastDataChange('asistencias', asistencia.id, 'create');
        logger.info({ asistenciaId: asistencia.id }, '[WS] Notificación de asistencia emitida a clientes');
      }
    } catch (wsErr) {
      // El fallo de WebSocket no debe interrumpir la respuesta HTTP
      logger.warn({ err: wsErr }, '[WS] Error al emitir notificación WebSocket (no crítico)');
    }

    res.status(201).json(asistencia);
  } catch (error) {
    logger.error({ err: error, body: req.body }, '[ERROR] Error registrando asistencia');
    res.status(500).json({ error: error.message });
  }
});



/**
 * GET /api/asistencias
 * Listar asistencias con filtros y paginación cursor (cacheado 2 min)
 */
router.get('/', cacheMiddleware('list'), async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
    const fecha = req.query.fecha; // YYYY-MM-DD
    const fechaDesde = req.query.desde;
    const fechaHasta = req.query.hasta;
    const alumno_id = req.query.alumno_id;
    const personal_id = req.query.personal_id;
    const tipo_evento = req.query.tipo_evento; // "entrada" o "salida"

    const where = {};

    // Filtro por fecha (día completo o rango personalizado)
    if (fechaDesde && fechaHasta) {
      where.timestamp = {
        gte: new Date(fechaDesde),
        lte: new Date(fechaHasta)
      };
    } else if (fecha) {
      let fechaInicio;
      if (fecha.includes('-')) {
        const [y, m, d] = fecha.split('-').map(Number);
        fechaInicio = new Date(y, m - 1, d);
      } else {
        fechaInicio = new Date(fecha);
      }
      fechaInicio.setHours(0, 0, 0, 0);
      const fechaFin = new Date(fechaInicio);
      fechaFin.setHours(23, 59, 59, 999);

      where.timestamp = {
        gte: fechaInicio,
        lte: fechaFin
      };
    }

    if (alumno_id) {
      where.alumno_id = parseInt(alumno_id);
    }
    
    if (personal_id) {
      where.personal_id = parseInt(personal_id);
    }

    if (tipo_evento) {
      where.tipo_evento = tipo_evento;
    }

    const asistencias = await prisma.asistencia.findMany({
      where,
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      orderBy: { timestamp: 'desc' },
      include: {
        alumno: {
          select: {
            id: true,
            carnet: true,
            nombres: true,
            apellidos: true,
            grado: true,
            seccion: true,
            jornada: true,
            sexo: true
          }
        },
        personal: {
          select: {
            id: true,
            carnet: true,
            nombres: true,
            apellidos: true,
            cargo: true,
            jornada: true,
            sexo: true
          }
        }
      }
    });

    const hasMore = asistencias.length > limit;
    const items = hasMore ? asistencias.slice(0, limit) : asistencias;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    const total = await prisma.asistencia.count({ where });

    res.json({
      total,
      count: items.length,
      asistencias: items,
      pagination: {
        nextCursor,
        hasMore,
        limit
      }
    });
  } catch (error) {
    logger.error({ err: error, query: req.query }, '[ERROR] Error listando asistencias');
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/asistencias/hoy
 * Listar asistencias del día actual
 */
router.get('/hoy', async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const asistencias = await prisma.asistencia.findMany({
      where: {
        timestamp: {
          gte: hoy,
          lt: manana
        }
      },
      orderBy: { timestamp: 'desc' },
      include: {
        alumno: {
          select: {
            id: true,
            carnet: true,
            nombres: true,
            apellidos: true,
            grado: true,
            seccion: true, // SECCION ASEGURADA
            jornada: true,
            sexo: true
          }
        },
        personal: {
          select: {
            id: true,
            carnet: true,
            nombres: true,
            apellidos: true,
            cargo: true,
            jornada: true,
            sexo: true
          }
        }
      }
    });

    // Estadísticas del día (PERSONAS ÚNICAS)
    const uniqueEntradas = new Set(
        asistencias.filter(a => a.tipo_evento === 'entrada').map(a => `${a.persona_tipo}-${a.alumno_id || a.personal_id}`)
    ).size;
    
    const uniqueSalidas = new Set(
        asistencias.filter(a => a.tipo_evento === 'salida').map(a => `${a.persona_tipo}-${a.alumno_id || a.personal_id}`)
    ).size;

    const uniquePuntuales = new Set(
        asistencias.filter(a => a.tipo_evento === 'entrada' && a.estado_puntualidad === 'puntual').map(a => `${a.persona_tipo}-${a.alumno_id || a.personal_id}`)
    ).size;

    const uniqueTardes = new Set(
        asistencias.filter(a => a.tipo_evento === 'entrada' && a.estado_puntualidad === 'tarde').map(a => `${a.persona_tipo}-${a.alumno_id || a.personal_id}`)
    ).size;

    const stats = {
      total: asistencias.length,
      entradas: uniqueEntradas,
      salidas: uniqueSalidas,
      puntuales: uniquePuntuales,
      tardes: uniqueTardes
    };

    res.json({
      fecha: hoy.toISOString().split('T')[0],
      stats,
      asistencias
    });
  } catch (error) {
    logger.error({
      err: error,
      route: '/api/asistencias/hoy'
    }, '[ERROR] Error obteniendo asistencias de hoy');
    res.status(500).json({ error: error?.message || 'Error interno' });
  }
});

function formatLocalDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeJornada(value) {
  return String(value || 'Matutina')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function deberiaAsistir(jornada, dia, jornadasConfiguradas) {
  const jornadaNormalizada = normalizeJornada(jornada);
  const configurada = jornadasConfiguradas.get(jornadaNormalizada);

  if (configurada) {
    return configurada.dias_activos.includes(dia);
  }

  if (jornadaNormalizada.includes('fin de semana')) {
    if (jornadaNormalizada.includes('sabado')) return dia === 'sabado';
    if (jornadaNormalizada.includes('domingo')) return dia === 'domingo';
    return dia === 'sabado' || dia === 'domingo';
  }

  if (jornadaNormalizada.includes('matutina') ||
      jornadaNormalizada.includes('vespertina') ||
      jornadaNormalizada.includes('nocturna') ||
      jornadaNormalizada.includes('diario')) {
    return ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].includes(dia);
  }

  return ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].includes(dia);
}

/**
 * GET /api/asistencias/ausentes
 * Detectar personas que no marcaron asistencia en una fecha específica
 * Query params:
 *   - fecha: YYYY-MM-DD (opcional, default: hoy)
 *   - tipo: 'alumno' | 'personal' | 'todos' (opcional, default: 'todos')
 */
router.get('/ausentes', async (req, res) => {
  try {
    const fechaParam = req.query.fecha;
    const tipo = req.query.tipo || 'todos';

    // Determinar rango de fecha
    let fechaInicio, fechaFin;
    if (fechaParam) {
      // Parse manual para evitar UTC offset
      if (fechaParam.includes('-')) {
          const [y, m, d] = fechaParam.split('-').map(Number);
          fechaInicio = new Date(y, m - 1, d);
      } else {
          fechaInicio = new Date(fechaParam);
      }
      fechaInicio.setHours(0, 0, 0, 0);
      
      fechaFin = new Date(fechaInicio);
      fechaFin.setHours(23, 59, 59, 999);
    } else {
      // Hoy por defecto
      fechaInicio = new Date();
      fechaInicio.setHours(0, 0, 0, 0);
      fechaFin = new Date();
      fechaFin.setHours(23, 59, 59, 999);
    }

    const jornadasConfiguradasRows = await prisma.jornadaConfigurada.findMany({
      where: { activa: true },
      select: { nombre: true, dias_activos: true }
    });

    const jornadasConfiguradas = new Map();
    jornadasConfiguradasRows.forEach((jornada) => {
      try {
        const diasActivos = JSON.parse(jornada.dias_activos);
        jornadasConfiguradas.set(normalizeJornada(jornada.nombre), {
          dias_activos: Array.isArray(diasActivos) ? diasActivos : []
        });
      } catch {
        jornadasConfiguradas.set(normalizeJornada(jornada.nombre), { dias_activos: [] });
      }
    });

    const nombreDia = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'][fechaInicio.getDay()];

    // Obtener todas las asistencias del día (solo entradas)
    const asistenciasDelDia = await prisma.asistencia.findMany({
      where: {
        timestamp: {
          gte: fechaInicio,
          lte: fechaFin
        },
        tipo_evento: 'entrada' // Solo considerar entradas
      },
      select: {
        alumno_id: true,
        personal_id: true,
        persona_tipo: true
      }
    });

    // Crear sets de IDs que SÍ asistieron (separados por tabla para evitar colisiones)
    const alumnosQueAsistieron = new Set(
      asistenciasDelDia
        .filter(a => a.alumno_id)
        .map(a => a.alumno_id)
    );

    const personalQueAsistio = new Set(
      asistenciasDelDia
        .filter(a => a.personal_id)
        .map(a => a.personal_id)
    );

    const ausentes = [];

    // Detectar alumnos ausentes
    if (tipo === 'todos' || tipo === 'alumno') {
      const alumnosActivos = await prisma.alumno.findMany({
        where: {
          estado: 'activo'
        },
        select: {
          id: true,
          carnet: true,
          nombres: true,
          apellidos: true,
          grado: true,
          seccion: true,
          jornada: true,
          sexo: true,
          foto_path: true // Added for photo display
        }
      });

      alumnosActivos.forEach(alumno => {
        if (deberiaAsistir(alumno.jornada, nombreDia, jornadasConfiguradas) &&
            !alumnosQueAsistieron.has(alumno.id)) {
          ausentes.push({
            ...alumno,
            tipo: 'alumno',
            estadoRevision: 'pendiente'
          });
        }
      });
    }

    // Detectar personal ausente
    if (tipo === 'todos' || tipo === 'personal') {
      const personalActivo = await prisma.personal.findMany({
        where: {
          estado: 'activo'
        },
        select: {
          id: true,
          carnet: true,
          nombres: true,
          apellidos: true,
          cargo: true,
          // departamento: true, // ERROR: Campo no existe en schema
          jornada: true,
          sexo: true,
          foto_path: true // Added for photo display
        }
      });

      personalActivo.forEach(persona => {
        if (deberiaAsistir(persona.jornada, nombreDia, jornadasConfiguradas) &&
            !personalQueAsistio.has(persona.id)) {
          ausentes.push({
            ...persona,
            tipo: 'personal',
            estadoRevision: 'pendiente'
          });
        }
      });
    }

    const fechaFormateada = formatLocalDate(fechaInicio);

    logger.info({ 
      fecha: fechaFormateada, 
      totalAusentes: ausentes.length,
      alumnos: ausentes.filter(a => a.tipo === 'alumno').length,
      personal: ausentes.filter(a => a.tipo === 'personal').length,
      sinAsistenciasRegistradas: asistenciasDelDia.length === 0
    }, '[OK] Ausentes detectados');

    res.json({
      fecha: fechaFormateada,
      total: ausentes.length,
      ausentes,
      sinAsistenciasRegistradas: asistenciasDelDia.length === 0,
      stats: {
        alumnos: ausentes.filter(a => a.tipo === 'alumno').length,
        personal: ausentes.filter(a => a.tipo === 'personal').length
      }
    });
  } catch (error) {
    logger.error({ err: error, query: req.query }, '[ERROR] Error detectando ausentes');
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/asistencias/sin-salida
 * Detectar personas que registraron entrada pero NO salida
 */
router.get('/sin-salida', async (req, res) => {
  try {
    const { fecha } = req.query;
    
    // Determinar fecha (hoy por defecto)
    let fechaInicio, fechaFin;
    if (fecha) {
      fechaInicio = new Date(fecha);
      fechaFin = new Date(fecha);
    } else {
      fechaInicio = new Date();
      fechaFin = new Date();
    }
    fechaInicio.setHours(0, 0, 0, 0);
    fechaFin.setHours(23, 59, 59, 999);

    // Obtener todas las entradas del día
    const entradas = await prisma.asistencia.findMany({
      where: {
        timestamp: {
          gte: fechaInicio,
          lte: fechaFin
        },
        tipo_evento: 'entrada'
      },
      select: {
        alumno_id: true,
        personal_id: true
      }
    });

    // Obtener todas las salidas del día
    const salidas = await prisma.asistencia.findMany({
      where: {
        timestamp: {
          gte: fechaInicio,
          lte: fechaFin
        },
        tipo_evento: 'salida'
      },
      select: {
        alumno_id: true,
        personal_id: true
      }
    });

    const sinSalida = [];
    
    // DEBUG: Trazar totales
    logger.info({ 
        entradas: entradas.length, 
        salidas: salidas.length 
    }, '[DEBUG] Analizando /sin-salida (Entradas vs Salidas)');

    // Lógica mejorada: Contar entradas vs salidas (para manejar re-ingresos)
    
    // 1. Alumnos
    const entradasAlumnos = {};
    entradas.forEach(e => { if(e.alumno_id) entradasAlumnos[e.alumno_id] = (entradasAlumnos[e.alumno_id] || 0) + 1; });
    const salidasAlumnos = {};
    salidas.forEach(s => { if(s.alumno_id) salidasAlumnos[s.alumno_id] = (salidasAlumnos[s.alumno_id] || 0) + 1; });

    for (const idStr of Object.keys(entradasAlumnos)) {
        const id = parseInt(idStr);
        const countEntradas = entradasAlumnos[id];
        const countSalidas = salidasAlumnos[id] || 0;

        if (countEntradas > countSalidas) {
             const alumno = await prisma.alumno.findUnique({
                where: { id },
                select: {
                    id: true, carnet: true, nombres: true, apellidos: true,
                    grado: true, seccion: true, jornada: true, sexo: true, foto_path: true
                }
             });
             if (alumno) sinSalida.push({ ...alumno, tipo: 'alumno' });
        }
    }

    // 2. Personal
    const entradasPersonal = {};
    entradas.forEach(e => { if(e.personal_id) entradasPersonal[e.personal_id] = (entradasPersonal[e.personal_id] || 0) + 1; });
    const salidasPersonal = {};
    salidas.forEach(s => { if(s.personal_id) salidasPersonal[s.personal_id] = (salidasPersonal[s.personal_id] || 0) + 1; });

    for (const idStr of Object.keys(entradasPersonal)) {
        const id = parseInt(idStr);
        const countEntradas = entradasPersonal[id];
        const countSalidas = salidasPersonal[id] || 0;

        if (countEntradas > countSalidas) {
             const persona = await prisma.personal.findUnique({
                where: { id },
                select: {
                    id: true, carnet: true, nombres: true, apellidos: true,
                    cargo: true, jornada: true, sexo: true, foto_path: true
                }
             });
             if (persona) sinSalida.push({ ...persona, tipo: 'personal' });
        }
    }

    logger.info({ 
      fecha: fechaInicio.toISOString().split('T')[0],
      totalSinSalida: sinSalida.length
    }, '[OK] Personas sin salida detectadas');

    res.json({
      fecha: fechaInicio.toISOString().split('T')[0],
      total: sinSalida.length,
      sinSalida,
      stats: {
        alumnos: sinSalida.filter(p => p.tipo === 'alumno').length,
        personal: sinSalida.filter(p => p.tipo === 'personal').length
      }
    });
  } catch (error) {
    logger.error({ err: error }, '[ERROR] Error detectando personas sin salida');
    res.status(500).json({ error: error.message });
  }
});


/**
 * GET /api/asistencias/stats
 * Obtener estadísticas de asistencias
 */
router.get('/stats', cacheMiddleware('stats'), async (req, res) => {
  try {
    const dias = parseInt(req.query.dias) || 7;
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaInicio.getDate() - dias);
    fechaInicio.setHours(0, 0, 0, 0);

    const asistencias = await prisma.asistencia.findMany({
      where: {
        persona_tipo: 'alumno',
        timestamp: {
          gte: fechaInicio
        }
      },
      select: {
        timestamp: true,
        tipo_evento: true,
        estado_puntualidad: true,
        alumno_id: true
      }
    });

    // Agrupar por día
    const porDia = {};
    asistencias.forEach(a => {
      const fecha = a.timestamp.toISOString().split('T')[0];
      if (!porDia[fecha]) {
        porDia[fecha] = { total: 0, entradas: 0, salidas: 0, puntuales: 0, tardes: 0, ausentes: 0 };
      }
      porDia[fecha].total++;
      if (a.tipo_evento === 'entrada') porDia[fecha].entradas++;
      if (a.tipo_evento === 'salida') porDia[fecha].salidas++;
      if (a.estado_puntualidad === 'puntual') porDia[fecha].puntuales++;
      if (a.estado_puntualidad === 'tarde') porDia[fecha].tardes++;
    });

    // Calcular ausentes para cada día
    const totalAlumnos = await prisma.alumno.count({
      where: { estado: 'activo' }
    });

    for (const fecha in porDia) {
      // Contar alumnos únicos que asistieron ese día
      const alumnosQueAsistieron = new Set(
        asistencias
          .filter(a => {
            if (!a.timestamp) return false;
            const f = a.timestamp.toISOString().split('T')[0];
            return f === fecha && a.tipo_evento === 'entrada' && a.alumno_id;
          })
          .map(a => a.alumno_id)
      );
      porDia[fecha].ausentes = Math.max(0, totalAlumnos - alumnosQueAsistieron.size);
    }

    res.json({
      periodo: `Últimos ${dias} días`,
      porDia
    });
  } catch (error) {
    logger.error({ err: error, dias: req.query.dias }, '[ERROR] Error obteniendo estadísticas');
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/asistencias/:id
 * Eliminar una asistencia (solo admin)
 */
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.asistencia.delete({
      where: { id }
    });

    logger.info({ asistenciaId: id }, '[OK] Asistencia eliminada');
    res.json({ success: true, message: 'Asistencia eliminada' });
  } catch (error) {
    logger.error({ err: error, asistenciaId: req.params.id }, '[ERROR] Error eliminando asistencia');
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/asistencias/:id
 * Obtener detalles de una asistencia específica
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    
    // Si no es un número, ignorar para que otras rutas (como /stats) puedan manejarlo si llegaran aquí
    if (isNaN(id)) return next();

    const asistencia = await prisma.asistencia.findUnique({
      where: { id },
      include: {
        alumno: {
          select: {
            id: true, carnet: true, nombres: true, apellidos: true,
            grado: true, seccion: true, jornada: true, sexo: true, foto_path: true
          }
        },
        personal: {
          select: {
            id: true, carnet: true, nombres: true, apellidos: true,
            cargo: true, jornada: true, sexo: true, foto_path: true
          }
        }
      }
    });

    if (!asistencia) return res.status(404).json({ error: 'Asistencia no encontrada' });
    res.json(asistencia);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

