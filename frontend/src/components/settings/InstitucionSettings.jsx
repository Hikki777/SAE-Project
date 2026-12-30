/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { BASE_URL } from '../../api/client';
import UserPhoto from './UserPhoto';
import GenderAvatar from '../GenderAvatar';
import { X, LogOut, Clock, Users, LogIn, Camera, Plus, Trash2, Save, Upload, AlertCircle, Edit, Building2, Timer } from 'lucide-react';

const InstitucionSettings = ({ formData, setFormData, logoPreview, handleLogoChange, handleSubmit, saving, directores, loadingDirectores, onAddDirector, onEditDirector, onDeleteDirector }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-8"
  >
    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
        <Building2 size={24} className="text-blue-600" />
        Información General
      </h3>
      <p className="text-sm text-gray-500 mt-1">Configura los datos principales de tu centro educativo.</p>
    </div>

    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Información Básica */}
      <div className="grid grid-cols-1 gap-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nombre de la Institución *
            </label>
            <input
              type="text"
              required
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ej: Colegio San José"
            />
          </div>
          <div className="md:col-span-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5 relative group">
              <span className="text-blue-600 font-bold">Ciclo Escolar</span>
              <AlertCircle size={14} className="text-amber-500 cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center">
                Esto define el prefijo de los carnets (Ej: A-2026...)
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </label>
            <input
              type="number"
              required
              min="2000"
              max="2100"
              value={formData.ciclo_escolar}
              onChange={(e) => setFormData({ ...formData, ciclo_escolar: parseInt(e.target.value) })}
              className="w-full bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-2.5 text-blue-900 dark:text-blue-100 font-bold text-center focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Dirección
          </label>
          <input
            type="text"
            value={formData.direccion}
            onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
            className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            placeholder="Calle, número, colonia, ciudad"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
            <input
              type="tel"
              value={formData.telefono}
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">País</label>
            <input
              type="text"
              value={formData.pais}
              onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Departamento/Estado</label>
            <input
              type="text"
              value={formData.departamento}
              onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Municipio</label>
            <input
              type="text"
              value={formData.municipio}
              onChange={(e) => setFormData({ ...formData, municipio: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Logo */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <h4 className="text-md font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <Upload size={20} className="text-blue-600" />
          Logo Institucional
        </h4>
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {logoPreview && (
            <div className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
              <img src={logoPreview} alt="Logo" className="w-32 h-32 object-contain" />
            </div>
          )}
          <div className="flex-1 w-full">
            <input
              id="logo-upload"
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleLogoChange}
              className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-300 dark:hover:file:bg-blue-900/50"
            />
            <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
              <AlertCircle size={12} />
              Máx 10MB. Al guardar, los códigos QR se regenerarán con el nuevo logo.
            </p>
          </div>
        </div>
      </div>

      {/* Horarios */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <h4 className="text-md font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <Clock size={20} className="text-blue-600" />
          Horarios y Puntualidad
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
              <LogIn size={16} className="text-green-600 dark:text-green-400" />
              Entrada
            </label>
            <input
              type="time"
              required
              value={formData.horario_inicio}
              onChange={(e) => setFormData({ ...formData, horario_inicio: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
              <LogOut size={16} className="text-orange-600 dark:text-orange-400" />
              Salida
            </label>
            <input
              type="time"
              required
              value={formData.horario_salida}
              onChange={(e) => setFormData({ ...formData, horario_salida: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
              <Timer size={16} className="text-blue-600 dark:text-blue-400" />
              Tolerancia (min)
            </label>
            <input
              type="number"
              min="0"
              max="60"
              value={formData.margen_puntualidad_min}
              onChange={(e) => setFormData({ ...formData, margen_puntualidad_min: parseInt(e.target.value) })}
              className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-gray-900 dark:text-gray-100"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? 'Guardando...' : 'Guardar Configuración'}
        </button>
      </div>
    </form>

    {/* Gestión de Directores */}
    <DirectoresList 
      directores={directores}
      loading={loadingDirectores}
      onAdd={onAddDirector}
      onEdit={onEditDirector}
      onDelete={onDeleteDirector}
    />
  </motion.div>
);

// --- SUBCOMPONENT: Directores List ---
const DirectoresList = ({ directores, loading, onAdd, onEdit, onDelete }) => (
  <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
    <div className="flex items-center justify-between mb-4">
      <h4 className="text-md font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
        <Users size={20} className="text-blue-600" />
        Equipo Directivo
      </h4>
      <button
        onClick={onAdd}
        className="text-sm bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-3 py-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors flex items-center gap-1.5 font-medium"
      >
        <Plus size={16} />
        Añadir Director
      </button>
    </div>

    {loading ? (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    ) : directores.length === 0 ? (
      <div className="bg-gray-50 dark:bg-gray-900/30 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center">
        <Users size={32} className="mx-auto text-gray-400 mb-2 opacity-50" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">No se han registrado directores aún.</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {directores.map((director) => (
          <div 
            key={director.id}
            className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all duration-200"
          >
            <div className="relative">
              {director.foto_path ? (
                <UserPhoto fotoPath={director.foto_path} nombres={director.nombres} sexo={director.sexo} size="lg" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center border-2 border-blue-100 dark:border-blue-900 overflow-hidden">
                  <GenderAvatar sexo={director.sexo} size={35} />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h5 className="font-bold text-gray-900 dark:text-gray-100 truncate">
                {director.nombres} {director.apellidos}
              </h5>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                {director.cargo}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded">
                  {director.jornada}
                </span>
                <span className="text-[10px] font-mono text-gray-400">
                  {director.carnet}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onEdit(director)}
                className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                title="Editar"
              >
                <Edit size={16} />
              </button>
              <button 
                onClick={() => onDelete(director.id)}
                className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                title="Eliminar"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// --- SUBCOMPONENT: Director Modal ---
const DirectorModal = ({ isOpen, onClose, director, onSave, saving, onWebcamClick, webcamPhoto, onClearWebcamPhoto }) => {
  const [localData, setLocalData] = React.useState({
    nombres: '',
    apellidos: '',
    cargo: 'Director',
    sexo: 'Masculino',
    jornada: 'Matutina'
  });
  const [foto, setFoto] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (director) {
      setLocalData({
        nombres: director.nombres || '',
        apellidos: director.apellidos || '',
        cargo: director.cargo || 'Director',
        sexo: director.sexo || 'Masculino',
        jornada: director.jornada || 'Matutina'
      });
      setPreview(director.foto_path ? `${BASE_URL}/api/uploads/${director.foto_path}` : null);
    } else {
      setLocalData({
        nombres: '',
        apellidos: '',
        cargo: 'Director',
        sexo: 'Masculino',
        jornada: 'Matutina'
      });
      setPreview(null);
    }
    setFoto(null);
    if (onClearWebcamPhoto) onClearWebcamPhoto();
  }, [director, isOpen, onClearWebcamPhoto]);

  React.useEffect(() => {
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
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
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
};

// --- SUBCOMPONENT: Usuario Settings ---

export default InstitucionSettings;
