/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import client from '../../api/client';
import { GraduationCap, Plus, Save, Trash2 } from 'lucide-react';

const GRADOS_BASE = [
  '1ro. Primaria', '2do. Primaria', '3ro. Primaria', '4to. Primaria', '5to. Primaria', '6to. Primaria',
  '1ro. Básico', '2do. Básico', '3ro. Básico',
  '4to. Diversificado/Carrera', '5to. Diversificado/Carrera', '6to. Diversificado/Carrera'
];

const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

const defaultJornadas = [
  { nombre: 'Diario Matutina', dias_activos: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'], modalidad: 'Presencial' },
  { nombre: 'Fin de Semana', dias_activos: ['sabado', 'domingo'], modalidad: 'Presencial' }
];

export default function ConfiguracionAcademicaSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [grados, setGrados] = useState(GRADOS_BASE);
  const [nuevoGrado, setNuevoGrado] = useState('');
  const [jornadas, setJornadas] = useState(defaultJornadas);
  const [nuevaJornada, setNuevaJornada] = useState('');
  const [nuevaJornadaDias, setNuevaJornadaDias] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [institucionResponse, jornadasResponse] = await Promise.all([
          client.get('/institucion'),
          client.get('/institucion/jornadas').catch(() => ({ data: [] }))
        ]);

        try {
          const configurados = institucionResponse.data?.grados_configurados
            ? JSON.parse(institucionResponse.data.grados_configurados)
            : [];
          setGrados(Array.isArray(configurados) && configurados.length > 0 ? configurados : GRADOS_BASE);
        } catch {
          setGrados(GRADOS_BASE);
        }

        const existentes = jornadasResponse.data || [];
        setJornadas(existentes.length > 0 ? existentes.map((jornada) => ({
          nombre: jornada.nombre,
          dias_activos: (() => {
            try { return JSON.parse(jornada.dias_activos); } catch { return []; }
          })(),
          modalidad: jornada.modalidad || 'Presencial'
        })) : defaultJornadas);
      } catch (error) {
        toast.error('Error cargando configuración académica');
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  const guardar = async () => {
    setSaving(true);
    try {
      await client.put('/institucion/academic-config', {
        grados_configurados: JSON.stringify(grados),
        jornadas_configuradas: JSON.stringify(jornadas)
      });
      toast.success('Configuración académica guardada');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error guardando configuración académica');
    } finally {
      setSaving(false);
    }
  };

  const toggleDia = (index, dia) => {
    setJornadas((prev) => prev.map((jornada, itemIndex) => itemIndex === index
      ? {
          ...jornada,
          dias_activos: jornada.dias_activos.includes(dia)
            ? jornada.dias_activos.filter((current) => current !== dia)
            : [...jornada.dias_activos, dia]
        }
      : jornada));
  };

  if (loading) {
    return <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">Cargando configuración académica...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-8"
    >
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <GraduationCap size={24} className="text-blue-600" />
          Configuración Académica
        </h3>
        <p className="text-sm text-gray-500 mt-1">Edita grados y jornadas después del Setup Wizard.</p>
      </div>

      <section className="space-y-4">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100">Grados académicos</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {GRADOS_BASE.map((grado) => (
            <label key={grado} className="flex items-center gap-2 text-sm bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={grados.includes(grado)}
                onChange={() => setGrados((prev) => prev.includes(grado)
                  ? prev.filter((item) => item !== grado)
                  : [...prev, grado])}
              />
              {grado}
            </label>
          ))}
          {grados.filter((grado) => !GRADOS_BASE.includes(grado)).map((grado) => (
            <label key={grado} className="flex items-center gap-2 text-sm bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked
                onChange={() => setGrados((prev) => prev.filter((item) => item !== grado))}
              />
              {grado}
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={nuevoGrado}
            onChange={(e) => setNuevoGrado(e.target.value)}
            placeholder="Ej: Primaria Acelerada, Bachillerato por Madurez"
            className="flex-1 border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600"
          />
          <button
            type="button"
            onClick={() => {
              const grado = nuevoGrado.trim();
              if (grado) {
                setGrados((prev) => prev.includes(grado) ? prev : [...prev, grado]);
                setNuevoGrado('');
              }
            }}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-2"
          >
            <Plus size={16} /> Agregar
          </button>
        </div>
      </section>

      <section className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100">Jornadas y días activos</h4>
        {jornadas.map((jornada, index) => (
          <div key={`${jornada.nombre}-${index}`} className="border rounded-lg p-4 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <input
                type="text"
                value={jornada.nombre}
                onChange={(e) => setJornadas((prev) => prev.map((item, itemIndex) => itemIndex === index
                  ? { ...item, nombre: e.target.value }
                  : item))}
                className="font-semibold border rounded px-2 py-1 dark:bg-gray-700 dark:border-gray-600"
              />
              <button
                type="button"
                onClick={() => setJornadas((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {DIAS.map((dia) => (
                <label key={dia} className="flex items-center gap-1 text-sm capitalize">
                  <input
                    type="checkbox"
                    checked={jornada.dias_activos.includes(dia)}
                    onChange={() => toggleDia(index, dia)}
                  />
                  {dia}
                </label>
              ))}
            </div>
          </div>
        ))}
        <div className="border rounded-lg p-4 dark:border-gray-700 space-y-3">
          <input
            type="text"
            value={nuevaJornada}
            onChange={(e) => setNuevaJornada(e.target.value)}
            placeholder="Ej: Semipresencial, Virtual, Fin de Semana Sábado"
            className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600"
          />
          <div className="flex flex-wrap gap-3">
            {DIAS.map((dia) => (
              <label key={dia} className="flex items-center gap-1 text-sm capitalize">
                <input
                  type="checkbox"
                  checked={nuevaJornadaDias.includes(dia)}
                  onChange={() => setNuevaJornadaDias((prev) => prev.includes(dia)
                    ? prev.filter((current) => current !== dia)
                    : [...prev, dia])}
                />
                {dia}
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const nombre = nuevaJornada.trim();
              if (nombre && nuevaJornadaDias.length > 0) {
                setJornadas((prev) => prev.some((item) => item.nombre.toLowerCase() === nombre.toLowerCase())
                  ? prev
                  : [...prev, { nombre, dias_activos: nuevaJornadaDias, modalidad: 'Presencial' }]);
                setNuevaJornada('');
                setNuevaJornadaDias([]);
              }
            }}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-2"
          >
            <Plus size={16} /> Agregar jornada
          </button>
        </div>
      </section>

      <button
        type="button"
        onClick={guardar}
        disabled={saving}
        className="px-5 py-3 rounded-lg bg-green-600 text-white font-semibold flex items-center gap-2 disabled:opacity-50"
      >
        <Save size={18} /> {saving ? 'Guardando...' : 'Guardar configuración académica'}
      </button>
    </motion.div>
  );
}
