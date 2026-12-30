import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { X, Camera, Upload, Save } from 'lucide-react';
import { BASE_URL } from '../../api/client';

/**
 * Modal para crear o editar un directivo en Configuracion -> Institucion.
 */
export default function DirectorModal({
  isOpen,
  onClose,
  director,
  onSave,
  saving,
  onWebcamClick,
  webcamPhoto,
  onClearWebcamPhoto,
}) {
  const [localData, setLocalData] = useState({
    nombres: '',
    apellidos: '',
    cargo: 'Director',
    sexo: 'Masculino',
    jornada: 'Matutina',
  });
  const [foto, setFoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (director) {
      setLocalData({
        nombres: director.nombres || '',
        apellidos: director.apellidos || '',
        cargo: director.cargo || 'Director',
        sexo: director.sexo || 'Masculino',
        jornada: director.jornada || 'Matutina',
      });
      setPreview(director.foto_path ? `${BASE_URL}/api/uploads/${director.foto_path}` : null);
    } else {
      setLocalData({
        nombres: '',
        apellidos: '',
        cargo: 'Director',
        sexo: 'Masculino',
        jornada: 'Matutina',
      });
      setPreview(null);
    }
    setFoto(null);
    if (onClearWebcamPhoto) onClearWebcamPhoto();
  }, [director, isOpen, onClearWebcamPhoto]);

  useEffect(() => {
    if (webcamPhoto) {
      setFoto(webcamPhoto.file);
      setPreview(webcamPhoto.preview);
    }
  }, [webcamPhoto]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(localData, foto);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">
              {director ? 'Editar Director' : 'Nuevo Director'}
            </h3>
            <p className="text-blue-100 text-sm opacity-90">
              Completa la información del directivo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Foto */}
          <div className="flex flex-col items-center gap-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors group overflow-hidden"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Camera size={32} className="text-gray-400" />
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Upload size={20} className="text-white" />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
                title="Subir archivo"
              >
                <Upload size={18} />
              </button>
              <button
                type="button"
                onClick={onWebcamClick}
                className="p-2 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400 transition-colors"
                title="Tomar foto con webcam"
              >
                <Camera size={18} />
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setFoto(file);
                  setPreview(URL.createObjectURL(file));
                }
              }}
              accept="image/*"
            />
            <span className="text-xs text-gray-500">Foto de perfil</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nombres *</label>
              <input
                type="text"
                required
                value={localData.nombres}
                onChange={(e) => setLocalData({ ...localData, nombres: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="Nombres"
              />
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Apellidos *</label>
              <input
                type="text"
                required
                value={localData.apellidos}
                onChange={(e) => setLocalData({ ...localData, apellidos: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="Apellidos"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Cargo *</label>
              <select
                required
                value={localData.cargo}
                onChange={(e) => setLocalData({ ...localData, cargo: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              >
                <option value="Director">Director</option>
                <option value="Directora">Directora</option>
                <option value="Director General">Director General</option>
                <option value="Directora General">Directora General</option>
                <option value="Director Técnico">Director Técnico</option>
                <option value="Directora Técnica">Directora Técnica</option>
                <option value="Director Administrativo">Director Administrativo</option>
                <option value="Directora Administrativa">Directora Administrativa</option>
                <option value="Subdirector">Subdirector</option>
                <option value="Subdirectora">Subdirectora</option>
                <option value="Subdirector Técnico">Subdirector Técnico</option>
                <option value="Subdirectora Técnica">Subdirectora Técnica</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Sexo *</label>
              <select
                required
                value={localData.sexo}
                onChange={(e) => setLocalData({ ...localData, sexo: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              >
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Jornada *</label>
              <select
                required
                value={localData.jornada}
                onChange={(e) => setLocalData({ ...localData, jornada: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              >
                <option value="Matutina">Matutina</option>
                <option value="Vespertina">Vespertina</option>
                <option value="Nocturna">Nocturna</option>
                <option value="Extendida">Extendida</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4 pb-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              ) : (
                <Save size={20} />
              )}
              {director ? 'Guardar Cambios' : 'Crear Director'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
}
