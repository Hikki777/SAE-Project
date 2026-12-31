/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, Home, Settings, BarChart3, Wrench, User, Clock, Users, FileText, Activity, ClipboardList, LogIn, Camera, Plus, Trash2, Save, XCircle, CheckCircle, Upload, Download, FileArchive, AlertOctagon, AlertCircle, RefreshCcw, Server, Lock, RotateCcw, Edit, FolderOpen, Building2, Timer, Smartphone } from 'lucide-react';
import WebcamCaptureModal from './WebcamCaptureModal';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'react-hot-toast';
import GenderAvatar from './GenderAvatar';
import client, { API_URL, BASE_URL } from '../api/client';
import ModalMigracionCiclo from './ModalMigracionCiclo';
import UserPhoto from './settings/UserPhoto';
import SettingsSidebar from './settings/SettingsSidebar';
import EquipoSettings from './settings/EquipoSettings';
import ControlAcademicoSettings from './settings/ControlAcademicoSettings';
import ConfiguracionAcademicaSettings from './settings/ConfiguracionAcademicaSettings';
import SistemaSettings from './settings/SistemaSettings';
import InstitucionSettings from './settings/InstitucionSettings';
import UsuarioSettings from './settings/UsuarioSettings';
import DirectorModal from './settings/DirectorModal';



// --- SUBCOMPONENT: Institucion Settings ---
export default function ConfiguracionPanel() {
  const [activeTab, setActiveTab] = useState('institucion');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    horario_inicio: '',
    horario_salida: '',
    margen_puntualidad_min: 5,
    direccion: '',
    email: '',
    telefono: '',
    pais: '',
    departamento: '',
    municipio: '',
    ciclo_escolar: new Date().getFullYear()
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoBase64, setLogoBase64] = useState(null);
  // Ciclo escolar original cargado desde BD (para detectar cambio)
  const [cicloEscolarOriginal, setCicloEscolarOriginal] = useState(null);
  // Modal de migración de ciclo
  const [showModalMigracion, setShowModalMigracion] = useState(false);
  const [estadoMigracionData, setEstadoMigracionData] = useState(null);
  const [migrandoEnProgreso, setMigrandoEnProgreso] = useState(false);
  // Datos pendientes de guardar mientras espera confirmación del modal
  const [pendingFormDataToSave, setPendingFormDataToSave] = useState(null);

  // Users State
  const [usuarios, setUsuarios] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [newUser, setNewUser] = useState({
    email: '',
    username: '',
    password: '',
    nombres: '',
    apellidos: '',
    cargo: '',
    jornada: '',
    rol: 'operador',
    foto_file: null,
    foto_preview: null
  });
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Equipos / Red State
  const [equipos, setEquipos] = useState([]);
  const [loadingEquipos, setLoadingEquipos] = useState(false);
  const [serverInfo, setServerInfo] = useState(null);

  // Directores State
  const [directores, setDirectores] = useState([]);
  const [loadingDirectores, setLoadingDirectores] = useState(false);
  const [showDirectorModal, setShowDirectorModal] = useState(false);
  const [editingDirector, setEditingDirector] = useState(null);
  const [newDirector, setNewDirector] = useState({
    carnet: '',
    nombres: '',
    apellidos: '',
    cargo: 'Director',
    sexo: 'Masculino',
    jornada: 'Matutina',
    foto_file: null,
    foto_preview: null
  });
  const [directorWebcamPhoto, setDirectorWebcamPhoto] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [webcamTarget, setWebcamTarget] = useState(null); // 'user' | 'director'

  // Modal de confirmación reutilizable (reemplaza window.confirm en toda la panel)
  const [confirmDialog, setConfirmDialog] = useState(null);
  // confirmDialog = { mensaje, onConfirm, tipo } | null
  const openConfirm = (mensaje, onConfirm, tipo = 'danger') => {
    setConfirmDialog({ mensaje, onConfirm, tipo });
  };
  const closeConfirm = () => setConfirmDialog(null);

  useEffect(() => {
    fetchConfig();
    fetchUsuarios();
    fetchCurrentUser();
    fetchEquipos();
    fetchServerInfo();
    fetchDirectores();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const response = await client.get('/auth/me');
      setCurrentUser(response.data);
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const fetchUsuarios = async () => {
    setLoadingUsers(true);
    try {
      const response = await client.get('/usuarios');
      setUsuarios(response.data.usuarios || []);
    } catch (error) {
      console.warn('Error fetching usuarios:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchDirectores = async () => {
    setLoadingDirectores(true);
    try {
      const response = await client.get('/docentes');
      // Filtrar directores por cargo
      const allPersonal = response.data.personal || [];
      const filtered = allPersonal.filter(p => 
        p.cargo.toLowerCase().includes('director') || 
        p.cargo.toLowerCase().includes('directora') ||
        p.cargo.toLowerCase().includes('subdirector') ||
        p.cargo.toLowerCase().includes('subdirectora')
      );
      setDirectores(filtered);
    } catch (error) {
      console.error('Error fetching directores:', error);
    } finally {
      setLoadingDirectores(false);
    }
  };

  const handleSaveDirector = async (directorData, fotoFile) => {
    setSaving(true);
    const toastId = toast.loading(editingDirector ? 'Actualizando director...' : 'Creando director...');
    try {
      const data = new FormData();
      Object.entries(directorData).forEach(([key, value]) => {
        data.append(key, value);
      });
      
      if (!editingDirector) {
        // Generar carnet sugerido temporal si es manual, o dejar que el backend lo maneje
        // Dado que unificamos DIR, podemos usar una lógica simple o carnetMode
        data.append('carnetMode', 'auto');
        data.append('estado', 'activo');
      }

      if (fotoFile) {
        data.append('foto', fotoFile);
      }

      if (editingDirector) {
        await client.put(`/docentes/${editingDirector.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Director actualizado con éxito', { id: toastId });
      } else {
        await client.post('/docentes', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Director creado con éxito', { id: toastId });
      }

      setShowDirectorModal(false);
      setEditingDirector(null);
      fetchDirectores();
    } catch (error) {
      console.error('Error saving director:', error);
      toast.error('Error al guardar director: ' + (error.response?.data?.error || error.message), { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDirector = async (id) => {
    openConfirm(
      '¿Está seguro de eliminar a este director? El registro se eliminará de la lista de personal.',
      async () => {
        const toastId = toast.loading('Eliminando director...');
        try {
          await client.delete(`/docentes/${id}`);
          toast.success('Director eliminado', { id: toastId });
          fetchDirectores();
        } catch (error) {
          console.error('Error deleting director:', error);
          toast.error('Error al eliminar director', { id: toastId });
        }
      }
    );
  };

  const handleNewUserPhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewUser({
          ...newUser,
          foto_file: file,
          foto_preview: reader.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateUser = async () => {
    if (isEditingUser) return handleUpdateUser();

    try {
      const formData = new FormData();
      formData.append('email', newUser.email);
      formData.append('username', newUser.username);
      formData.append('password', newUser.password);
      formData.append('nombres', newUser.nombres);
      formData.append('apellidos', newUser.apellidos);
      formData.append('cargo', newUser.cargo);
      formData.append('jornada', newUser.jornada);
      formData.append('rol', newUser.rol);
      
      if (newUser.foto_file) {
        formData.append('foto', newUser.foto_file);
      }

      await client.post('/usuarios', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Usuario creado exitosamente');
      closeUserModal();
      fetchUsuarios();
    } catch (error) {
      toast.error('Error al crear usuario: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleUpdateUser = async () => {
    try {
      const formData = new FormData();
      formData.append('email', newUser.email);
      if (newUser.password) formData.append('password', newUser.password);
      formData.append('nombres', newUser.nombres);
      formData.append('apellidos', newUser.apellidos);
      formData.append('cargo', newUser.cargo);
      formData.append('jornada', newUser.jornada);
      formData.append('rol', newUser.rol);
      formData.append('username', newUser.username);
      formData.append('activo', newUser.activo);

      if (newUser.foto_file) {
        formData.append('foto', newUser.foto_file);
      }

      await client.put(`/usuarios/${editingUserId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Usuario actualizado correctamente');
      closeUserModal();
      fetchUsuarios();
    } catch (error) {
      toast.error('Error al actualizar: ' + (error.response?.data?.error || error.message));
    }
  };

  const closeUserModal = () => {
    setShowUserModal(false);
    setIsEditingUser(false);
    setEditingUserId(null);
    setNewUser({ 
      email: '', 
      password: '', 
      nombres: '', 
      apellidos: '', 
      cargo: '', 
      jornada: '', 
      rol: 'operador',
      foto_file: null,
      foto_preview: null
    });
  };

  const handleDeleteUser = async (id) => {
    openConfirm(
      '¿Está seguro de eliminar este usuario? Esta acción no se puede deshacer.',
      async () => {
        try {
          await client.delete(`/usuarios/${id}`);
          toast.success('Usuario eliminado');
          fetchUsuarios();
        } catch (error) {
          toast.error('Error al eliminar usuario: ' + (error.response?.data?.error || error.message));
        }
      }
    );
  };

  const handlePhotoUpload = async (userId, file) => {
    const formData = new FormData();
    formData.append('foto', file);

    const toastId = toast.loading('Subiendo foto...');
    try {
      await client.post(`/usuarios/${userId}/foto`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Foto actualizada', { id: toastId });
      fetchUsuarios();
      
      // Si es el usuario actual, actualizar contexto si es necesario
      if (currentUser && currentUser.id === userId) {
        fetchCurrentUser();
      }
    } catch (error) {
      console.error(error);
      toast.error('Error subiendo foto', { id: toastId });
    }
  };

  // Network / Equipos Handlers
  const fetchEquipos = async () => {
    setLoadingEquipos(true);
    try {
      const response = await client.get('/equipos');
      setEquipos(response.data);
    } catch (error) {
      console.error('Error fetching equipos:', error);
    } finally {
      setLoadingEquipos(false);
    }
  };

  const fetchServerInfo = async () => {
    try {
      const response = await client.get('/equipos/server-info');
      setServerInfo(response.data);
    } catch (error) {
      console.error('Error fetching server info:', error);
    }
  };

  const handleApproveEquipo = async (id, aprobado) => {
    try {
      await client.put(`/equipos/${id}/approve`, { aprobado });
      toast.success(aprobado ? 'Equipo aprobado' : 'Acceso revocado');
      fetchEquipos();
    } catch (error) {
      toast.error('Error al actualizar equipo');
    }
  };

  const handleDeleteEquipo = async (id) => {
    openConfirm(
      '¿Eliminar este equipo? Deberá registrarse nuevamente si intenta conectar.',
      async () => {
        try {
          await client.delete(`/equipos/${id}`);
          toast.success('Equipo eliminado');
          fetchEquipos();
        } catch (error) {
          toast.error('Error al eliminar equipo');
        }
      },
      'warning'
    );
  };

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await client.get('/institucion');
      const data = response.data;
      const ciclo = data.ciclo_escolar || new Date().getFullYear();
      setFormData({
        nombre: data.nombre || '',
        horario_inicio: data.horario_inicio || '',
        horario_salida: data.horario_salida || '',
        margen_puntualidad_min: data.margen_puntualidad_min || 5,
        direccion: data.direccion || '',
        email: data.email || '',
        telefono: data.telefono || '',
        departamento: data.departamento || '',
        municipio: data.municipio || '',
        pais: data.pais || '',
        ciclo_escolar: ciclo
      });
      // Guardar el ciclo original para detectar si cambia
      setCicloEscolarOriginal(ciclo);
      
      if (data.logo_path) {
        const logoUrl = data.logo_path.startsWith('http') 
          ? data.logo_path 
          : `${BASE_URL}/api/uploads/${data.logo_path}?t=${Date.now()}`;
        setLogoPreview(logoUrl);
      }
    } catch (error) {
      console.error('Error fetching institucion:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('El logo debe pesar menos de 10MB');
      return;
    }

    if (!file.type.match(/image\/(png|jpg|jpeg)/)) {
      toast.error('Solo se permiten imágenes PNG, JPG o JPEG');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setLogoBase64(base64);
      setLogoPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  // Función interna que ejecuta el guardado real
  const ejecutarGuardado = async (datos) => {
    setSaving(true);
    try {
      const dataToSend = new FormData();
      const snapshot = datos || formData;

      Object.keys(snapshot).forEach(key => {
        if (snapshot[key] !== null && snapshot[key] !== undefined) {
          dataToSend.append(key, snapshot[key]);
        }
      });

      const fileInput = document.getElementById('logo-upload');
      if (fileInput && fileInput.files[0]) {
        dataToSend.append('logo', fileInput.files[0]);
      }

      await client.put('/institucion', dataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('✅ Configuración guardada correctamente');
      setLogoBase64(null);
      fetchConfig();
    } catch (error) {
      toast.error('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cicloActual = Number(cicloEscolarOriginal);
    const cicloNuevo  = Number(formData.ciclo_escolar);
    const cicloCambio = cicloEscolarOriginal !== null && cicloNuevo > cicloActual;

    if (cicloCambio) {
      // Siempre mostrar el modal al subir el año — con o sin migraciones pendientes
      setSaving(true);
      try {
        const res = await client.get(`/migracion/estado?anio=${cicloActual}`);
        setEstadoMigracionData(res.data);
      } catch (err) {
        console.warn('No se pudo verificar estado de migración:', err.message);
        // Si falla la consulta, mostrar modal con datos vacíos (no bloquear)
        setEstadoMigracionData({
          migracionPendiente: false,
          totalActivos: 0,
          totalPendientes: 0,
          totalYaMigrados: 0,
          preview: { promociones: [], graduaciones: [], sinRegla: [] },
          resumenPromocion: {}
        });
      } finally {
        setSaving(false);
      }
      setPendingFormDataToSave({ ...formData });
      setShowModalMigracion(true);
    } else {
      await ejecutarGuardado();
    }
  };

  // Acción: Solo cambiar año sin migrar
  const handleSoloGuardarCiclo = async () => {
    setShowModalMigracion(false);
    setEstadoMigracionData(null);
    await ejecutarGuardado(pendingFormDataToSave);
    setPendingFormDataToSave(null);
  };

  // Acción: Migrar primero, luego guardar ciclo
  const handleMigrarYGuardar = async () => {
    setMigrandoEnProgreso(true);
    try {
      await client.post('/migracion/fin-de-anio', {
        anioEscolar: cicloEscolarOriginal
      });
      toast.success(`🎓 Migración del ciclo ${cicloEscolarOriginal} completada`);
      setShowModalMigracion(false);
      setEstadoMigracionData(null);
      await ejecutarGuardado(pendingFormDataToSave);
      setPendingFormDataToSave(null);
    } catch (error) {
      toast.error('Error en la migración: ' + (error.response?.data?.error || error.message));
    } finally {
      setMigrandoEnProgreso(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
          <Settings className="text-blue-600" size={36} />
          Configuración Global
        </h2>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <SettingsSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Content Area */}
        <div className="flex-1 min-h-[500px]">
          <AnimatePresence mode="wait">
            {activeTab === 'institucion' && (
              <InstitucionSettings 
                key="institucion"
                formData={formData} 
                setFormData={setFormData}
                logoPreview={logoPreview}
                handleLogoChange={handleLogoChange}
                handleSubmit={handleSubmit}
                saving={saving}
                directores={directores}
                loadingDirectores={loadingDirectores}
                onAddDirector={() => {
                  setEditingDirector(null);
                  setShowDirectorModal(true);
                }}
                onEditDirector={(director) => {
                  setEditingDirector(director);
                  setShowDirectorModal(true);
                }}
                onDeleteDirector={handleDeleteDirector}
              />
            )}
            {activeTab === 'usuarios' && (
              <UsuarioSettings 
                key="usuarios"
                usuarios={usuarios}
                loadingUsers={loadingUsers}
                showUserModal={showUserModal}
                setShowUserModal={setShowUserModal}
                newUser={newUser}
                setNewUser={setNewUser}
                handleCreateUser={handleCreateUser}
                handleDeleteUser={handleDeleteUser}
                fetchUsuarios={fetchUsuarios}
                handlePhotoUpload={handlePhotoUpload}
                handleNewUserPhotoChange={handleNewUserPhotoChange}
                setIsEditingUser={setIsEditingUser}
                setEditingUserId={setEditingUserId}
              />
            )}
            {activeTab === 'equipos' && (
              <EquipoSettings 
                key="equipos"
                equipos={equipos}
                loading={loadingEquipos}
                onApprove={handleApproveEquipo}
                onDelete={handleDeleteEquipo}
                serverInfo={serverInfo}
              />
            )}
            {activeTab === 'academico' && (
              <ControlAcademicoSettings key="academico" />
            )}
            {activeTab === 'configuracion-academica' && (
              <ConfiguracionAcademicaSettings key="configuracion-academica" />
            )}
            {activeTab === 'sistema' && (
              <SistemaSettings key="sistema" currentUser={currentUser} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ═══ Modal de Confirmación Global (reemplaza window.confirm) ═══ */}
      {confirmDialog && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: -10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-start gap-4 mb-5">
              <div className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center ${
                confirmDialog.tipo === 'warning'
                  ? 'bg-amber-100 dark:bg-amber-900/30'
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                <AlertCircle size={24} className={confirmDialog.tipo === 'warning' ? 'text-amber-600' : 'text-red-600'} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base mb-1">Confirmar acción</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{confirmDialog.mensaje}</p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeConfirm}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 font-medium text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => { closeConfirm(); confirmDialog.onConfirm(); }}
                className={`px-4 py-2 rounded-lg text-white font-semibold text-sm transition-colors shadow-sm ${
                  confirmDialog.tipo === 'warning'
                    ? 'bg-amber-500 hover:bg-amber-600'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Confirmar
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Modal Crear Usuario (Portal) */}
      {showUserModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {isEditingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h3>
              <button onClick={closeUserModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Foto del Usuario */}
              <div className="flex flex-col items-center gap-1 mb-1">
                <div className="relative group/avatar-new flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center overflow-hidden">
                    {newUser.foto_preview ? (
                      <img src={newUser.foto_preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : newUser.foto_path ? (
                      <img 
                        src={`${BASE_URL}/api/uploads/${newUser.foto_path}`} 
                        alt="Profile" 
                        className="w-full h-full object-cover" 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <Camera size={28} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.onchange = (e) => handleNewUserPhotoChange(e);
                        input.click();
                      }}
                      className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-500 hover:text-blue-600 transition-colors"
                      title="Subir foto"
                    >
                      <Upload size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWebcamTarget('user');
                        setShowWebcam(true);
                      }}
                      className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                      title="Usar Cámara"
                    >
                      <Camera size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold mt-1">Foto de Perfil</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nombres</label>
                  <input
                    type="text"
                    value={newUser.nombres}
                    onChange={e => setNewUser({...newUser, nombres: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Apellidos</label>
                  <input
                    type="text"
                    value={newUser.apellidos}
                    onChange={e => setNewUser({...newUser, apellidos: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nombre de Usuario</label>
                  <input
                    type="text"
                    value={newUser.username}
                    onChange={e => setNewUser({...newUser, username: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    placeholder="usuario123"
                    required={!newUser.email}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email (Opcional)</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={e => setNewUser({...newUser, email: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    placeholder="correo@ejemplo.com"
                    required={!newUser.username}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Contraseña {isEditingUser && "(Dejar vacío para mantener)"}</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={e => setNewUser({...newUser, password: e.target.value})}
                  className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Cargo</label>
                  <select
                    value={newUser.cargo}
                    onChange={e => setNewUser({...newUser, cargo: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    required
                  >
                    <option value="">Seleccione...</option>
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
                    <option value="Docente">Docente</option>
                    <option value="Secretaria">Secretaria</option>
                    <option value="Secretario">Secretario</option>
                    <option value="Secretaria General">Secretaria General</option>
                    <option value="Secretario General">Secretario General</option>
                    <option value="Operativo">Operativo</option>
                    <option value="Auxiliar">Auxiliar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Jornada</label>
                  <select
                    value={newUser.jornada}
                    onChange={e => setNewUser({...newUser, jornada: e.target.value})}
                    className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    required
                  >
                    <option value="">Seleccione...</option>
                    <option value="Matutina">Matutina</option>
                    <option value="Vespertina">Vespertina</option>
                    <option value="Nocturna">Nocturna</option>
                    <option value="Semipresencial">Semipresencial</option>
                    <option value="Virtual">Virtual</option>
                    <option value="Fin de Semana (Sábado)">Fin de Semana (Sábado)</option>
                    <option value="Fin de Semana (Domingo)">Fin de Semana (Domingo)</option>
                    <option value="Extendida">Extendida</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Rol</label>
                <select
                  value={newUser.rol}
                  onChange={e => setNewUser({...newUser, rol: e.target.value})}
                  className="w-full px-3 py-1.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="operador">Operador (Básico)</option>
                  <option value="admin">Administrador (Total)</option>
                </select>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-end gap-3">
              <button
                onClick={closeUserModal}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 rounded-lg"
              >
                Cancelar
              </button>
               <button
                onClick={isEditingUser ? handleUpdateUser : handleCreateUser}
                disabled={(!newUser.email && !newUser.username) || (!isEditingUser && !newUser.password)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
              >
                {isEditingUser ? 'Guardar Cambios' : 'Crear Usuario'}
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
      <DirectorModal 
        isOpen={showDirectorModal}
        onClose={() => setShowDirectorModal(false)}
        director={editingDirector}
        onSave={handleSaveDirector}
        saving={saving}
        onWebcamClick={() => {
          setWebcamTarget('director');
          setShowWebcam(true);
        }}
        webcamPhoto={directorWebcamPhoto}
        onClearWebcamPhoto={setDirectorWebcamPhoto}
      />

      <WebcamCaptureModal 
        isOpen={showWebcam}
        onClose={() => {
          setShowWebcam(false);
          setWebcamTarget(null);
        }}
        onCapture={(file, preview) => {
          if (webcamTarget === 'user') {
            setNewUser(prev => ({
              ...prev,
              foto_file: file,
              foto_preview: preview
            }));
          } else if (webcamTarget === 'director') {
            setDirectorWebcamPhoto({ file, preview });
          }
          setShowWebcam(false);
        }}
      />
      {/* ═══ Modal de Migración de Ciclo Escolar ═══ */}
      <ModalMigracionCiclo
        isOpen={showModalMigracion}
        onClose={() => {
          setShowModalMigracion(false);
          setEstadoMigracionData(null);
          setPendingFormDataToSave(null);
        }}
        onSoloGuardar={handleSoloGuardarCiclo}
        onMigrarYGuardar={handleMigrarYGuardar}
        cicloAnterior={cicloEscolarOriginal}
        cicloNuevo={formData.ciclo_escolar}
        estadoData={estadoMigracionData}
        migrandoEnProgreso={migrandoEnProgreso}
      />
    </div>
  );
}
