/* eslint-disable no-unused-vars */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import client, { BASE_URL } from '../../api/client';
import { Trash2, Upload, Download, FileArchive, AlertOctagon, AlertCircle, Server, FolderOpen } from 'lucide-react';

const SistemaSettings = ({ currentUser }) => {

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [masterKeyInput, setMasterKeyInput] = useState('');
  const [resetting, setResetting] = useState(false);
  const [systemInfo, setSystemInfo] = useState(null);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  
  // Backup/Restore states
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupPassword, setBackupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [showCreatingModal, setShowCreatingModal] = useState(false); // Modal de carga
  const [showRestoreModal, setShowRestoreModal] = useState(false); // Modal de restauración
  const [restorePassword, setRestorePassword] = useState('');
  const [selectedBackupFile, setSelectedBackupFile] = useState(null);
  
  const fileInputRef = useRef(null); // Ref para el input de archivo

  const isAdmin = currentUser?.rol === 'admin';

  useEffect(() => {
    fetchSystemInfo();
  }, []);

  const fetchSystemInfo = async () => {
    try {
      const response = await client.get('/metrics');
      setSystemInfo(response.data);
    } catch (error) {
      console.error('Error fetching system info:', error);
    }
  };

  // Detectar SO del cliente con versión específica
  const getClientOS = () => {
    const userAgent = window.navigator.userAgent;
    const platform = window.navigator.platform;
    
    // Windows - Detectar versión y edición específica
    if (userAgent.indexOf('Win') !== -1 || platform.indexOf('Win') !== -1) {
      let windowsVersion = 'Windows';
      let windowsEdition = '';
      
      // Detectar versión base
      if (userAgent.indexOf('Windows NT 10.0') !== -1) {
        windowsVersion = 'Windows 11'; // Asumimos Windows 11 para NT 10.0 moderno
        
        // Intentar detectar edición específica del userAgent
        // Algunas ediciones especiales pueden aparecer en el userAgent
        if (userAgent.indexOf('IoT') !== -1) {
          windowsEdition = ' IoT';
        }
        if (userAgent.indexOf('Enterprise') !== -1) {
          windowsEdition += ' Enterprise';
        }
        if (userAgent.indexOf('LTSC') !== -1 || userAgent.indexOf('LTSB') !== -1) {
          windowsEdition += ' LTSC';
        }
        
        // Si no se detectó edición específica, intentar con User-Agent Client Hints
        if (!windowsEdition && navigator.userAgentData) {
          // Esta API moderna puede dar más información
          navigator.userAgentData.getHighEntropyValues(['platformVersion', 'model'])
            .then(ua => {
              // Información silenciosa para depuración si fuera necesario
            })
            .catch(() => {});
        }
        
        return windowsVersion + windowsEdition || windowsVersion;
      }
      if (userAgent.indexOf('Windows NT 6.3') !== -1) return 'Windows 8.1';
      if (userAgent.indexOf('Windows NT 6.2') !== -1) return 'Windows 8';
      if (userAgent.indexOf('Windows NT 6.1') !== -1) return 'Windows 7';
      if (userAgent.indexOf('Windows NT 6.0') !== -1) return 'Windows Vista';
      return 'Windows';
    }
    
    // macOS - Detectar versión
    if (userAgent.indexOf('Mac') !== -1 || platform.indexOf('Mac') !== -1) {
      // Intentar extraer versión de macOS
      const macMatch = userAgent.match(/Mac OS X (\d+)[._](\d+)([._](\d+))?/);
      if (macMatch) {
        const major = parseInt(macMatch[1]);
        const minor = parseInt(macMatch[2]);
        
        // Mapear versiones a nombres
        const macVersions = {
          '10.15': 'macOS Catalina',
          '10.16': 'macOS Big Sur',
          '11': 'macOS Big Sur',
          '12': 'macOS Monterey',
          '13': 'macOS Ventura',
          '14': 'macOS Sonoma',
          '15': 'macOS Sequoia'
        };
        
        const versionKey = major >= 11 ? `${major}` : `${major}.${minor}`;
        return macVersions[versionKey] || `macOS ${major}.${minor}`;
      }
      return 'macOS';
    }
    
    // Linux - Intentar detectar distribución
    if (userAgent.indexOf('Linux') !== -1 && userAgent.indexOf('Android') === -1) {
      if (userAgent.indexOf('Ubuntu') !== -1) return 'Ubuntu Linux';
      if (userAgent.indexOf('Fedora') !== -1) return 'Fedora Linux';
      if (userAgent.indexOf('Debian') !== -1) return 'Debian Linux';
      if (userAgent.indexOf('Mint') !== -1) return 'Linux Mint';
      return 'Linux';
    }
    
    // Móviles
    if (userAgent.indexOf('Android') !== -1) {
      const androidMatch = userAgent.match(/Android (\d+(\.\d+)?)/);
      return androidMatch ? `Android ${androidMatch[1]}` : 'Android';
    }
    
    if (userAgent.indexOf('iPhone') !== -1 || userAgent.indexOf('iPad') !== -1) {
      const iosMatch = userAgent.match(/OS (\d+)[._](\d+)/);
      return iosMatch ? `iOS ${iosMatch[1]}.${iosMatch[2]}` : 'iOS';
    }
    
    return 'Desconocido';
  };

  // Crear backup cifrado
  const handleCrearBackup = () => {
    setShowBackupModal(true);
  };

  const confirmarCrearBackup = async () => {
    if (backupPassword.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    
    if (backupPassword !== confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    
    setShowBackupModal(false);
    setBackupPassword('');
    setConfirmPassword('');
    setShowCreatingModal(true); // Mostrar modal de "Procesando"

    try {
      const response = await client.post('/backup/create', 
        { 
          password: backupPassword,
          confirmPassword: confirmPassword 
        },
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sistema-backup-${new Date().toISOString().split('.')[0].replace(/:/g, '-')}.bak`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('✅ Backup creado correctamente');
      toast('💾 Guarda la contraseña en un lugar seguro', { 
        duration: 5000,
        icon: '⚠️' 
      });
      
    } catch (error) {
      console.error(error);
      let errorMsg = 'Error al crear backup';
      
      // Si la respuesta es un Blob (porque esperabamos archivo), hay que leerlo
      if (error.response?.data instanceof Blob) {
         try {
           const blobText = await error.response.data.text();
           const errorJson = JSON.parse(blobText);
           errorMsg = errorJson.error || errorMsg;
         } catch (e) {
           console.error('Error parsing blob error:', e);
         }
      } else {
         errorMsg = error.response?.data?.error || error.message || errorMsg;
      }
      
      toast.error(errorMsg);
    } finally {
      setCreatingBackup(false);
      setShowCreatingModal(false); // Ocultar modal al finalizar
    }
  };

  // Restaurar backup
  // Restaurar backup - Paso 1: Selección de archivo
  const handleRestaurarBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar extensión
    if (!file.name.endsWith('.bak')) {
      toast.error('❌ Archivo inválido. Debe ser un archivo .bak');
      e.target.value = '';
      return;
    }

    setSelectedBackupFile(file);
    setShowRestoreModal(true);
    // Resetear input para permitir seleccionar el mismo archivo si falla
    e.target.value = '';
  };

  // Restaurar backup - Paso 2: Confirmación con contraseña
  const handleConfirmRestore = async () => {
    if (!restorePassword) {
      toast.error('Ingrese la contraseña del backup');
      return;
    }

    if (!selectedBackupFile) {
      toast.error('❌ No se ha seleccionado archivo de backup. Por favor seleccione uno e intente nuevamente.');
      setShowRestoreModal(false);
      return;
    }

    setRestoringBackup(true);
    const formData = new FormData();
    formData.append('backup', selectedBackupFile);
    formData.append('password', restorePassword);
    
    try {
      const token = localStorage.getItem('token');
      // Usar fetch nativo para evitar interferencia de interceptores de axios en subidas pesadas
      const response = await fetch(`${BASE_URL || ''}/api/backup/restore`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // NO establecer Content-Type: multipart/form-data manualmente para que el
          // navegador asigne el boundary correcto automáticamente.
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('✅ Sistema restaurado correctamente');
        toast('🔄 Reiniciando servidor...', { duration: 3000 });
        setShowRestoreModal(false);
        setSelectedBackupFile(null);
        setRestorePassword('');
        
        setTimeout(() => {
          window.location.hash = '/login';
        }, 3000);
      } else {
        console.error('[RESTORE-ERROR] Servidor respondió con error:', data);
        let errorMsg = 'Error al restaurar backup';
        
        if (response.status === 401) {
          errorMsg = '❌ Contraseña incorrecta o sesión expirada';
        } else if (response.status === 400) {
          errorMsg = data.error || 'Error en validación de archivo';
        } else if (data.error) {
          errorMsg = data.error;
        }

        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Error de red/petición en restauración:', error);
      toast.error('Error de conexión al restaurar backup: ' + error.message);
    } finally {
      setRestoringBackup(false);
      setClickedConfirmRestore(false);
    }
  };

  const [clickedConfirmRestore, setClickedConfirmRestore] = useState(false);

  // Factory Reset
  const handleFactoryReset = async () => {
    
    if (!masterKeyInput) {
       toast.error('Ingrese la Clave Maestra');
       return;
    }
    
    // Abrir modal de confirmación final
    setShowResetConfirmModal(true);
  };

  const executeFactoryReset = async () => {
    setResetting(true);
    try {
      await client.post('/admin/reset-factory', { masterKey: masterKeyInput });
      toast.success('Sistema restablecido correctamente. Reiniciando...');
      setTimeout(() => {
        localStorage.clear();
        sessionStorage.clear();
        window.location.reload(); // Recarga total para asegurar estado limpio
      }, 2000);
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || error.message;
      if (error.response?.status === 401) {
        toast.error('❌ Clave Maestra Incorrecta');
      } else {
        toast.error('Error al resetear: ' + errorMsg);
      }
      setResetting(false);
      setShowResetConfirmModal(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Información del Sistema */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
          <Server size={24} className="text-blue-600" />
          Información del Sistema
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Versión</p>
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">SAE v{__APP_VERSION__}</p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tu Dispositivo</p>
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{getClientOS()}</p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Sistema operativo del cliente</p>
          </div>
          
          {systemInfo && (
            <>
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Uptime</p>
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {Math.floor(systemInfo.uptime.hours)}h {Math.floor((systemInfo.uptime.hours % 1) * 60)}m
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Base de Datos</p>
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {systemInfo.database.alumnos + systemInfo.database.personal} registros
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemInfo.database.alumnos} alumnos, {systemInfo.database.personal} personal
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Plataforma Servidor</p>
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {systemInfo.system.platform}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">SQLite local</p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Memoria Usada</p>
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {systemInfo.system.memoryUsage.rss}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 rounded">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>ℹ️ Información:</strong> El sistema está funcionando correctamente. 
            La base de datos está en SQLite local para mejor rendimiento.
          </p>
        </div>
      </div>

      {/* Backup y Restauración */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
          <FileArchive size={24} className="text-green-600" />
          Backup y Restauración
        </h3>
        
        {!isAdmin ? (
          <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" size={24} />
              <div>
                <h4 className="text-amber-800 dark:text-amber-300 font-bold mb-2">
                  Acceso Restringido - Solo Administradores
                </h4>
                <p className="text-sm text-amber-700 dark:text-amber-400 mb-2">
                  Las funciones de backup y restauración están reservadas exclusivamente para usuarios con rol de <strong>Administrador</strong>.
                </p>
                <p className="text-xs text-amber-600 dark:text-amber-500">
                  Si necesitas crear un respaldo o restaurar el sistema, contacta a un administrador (Director, Subdirector o Administrador).
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Crear Backup */}
            <div className="bg-emerald-50 dark:bg-emerald-900/10 border-2 border-emerald-200 dark:border-emerald-800 rounded-lg p-6">
              <h4 className="text-emerald-800 dark:text-emerald-400 font-bold flex items-center gap-2 mb-2">
                <Download size={24} className="text-emerald-600 dark:text-emerald-500" />
                Crear Backup del Sistema
              </h4>
              <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-4">
                Genera un archivo cifrado (.bak) con todos los datos del sistema: base de datos, fotos, QRs y configuración.
              </p>
              <button
                onClick={handleCrearBackup}
                disabled={creatingBackup}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                <Download size={18} />
                {creatingBackup ? 'Iniciando...' : 'Crear Backup Cifrado'}
              </button>
            </div>

            {/* Restaurar Backup */}
            <div className="bg-orange-50 dark:bg-orange-900/10 border-2 border-orange-200 dark:border-orange-800 rounded-lg p-6">
              <h4 className="text-orange-800 dark:text-orange-400 font-bold flex items-center gap-2 mb-2">
                <Upload size={24} className="text-orange-600 dark:text-orange-500" />
                Restaurar desde Backup
              </h4>
              <p className="text-sm text-orange-700 dark:text-orange-300 mb-6">
                Selecciona un archivo <strong>.bak</strong> para restaurar el sistema completo. Se te pedirá la contraseña del archivo.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".bak"
                  onChange={handleRestaurarBackup}
                  className="hidden" 
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={restoringBackup}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-orange-500/20 disabled:opacity-50"
                >
                  {restoringBackup ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Restaurando...
                    </>
                  ) : (
                    <>
                      <FolderOpen size={18} />
                      Seleccionar Archivo .bak
                    </>
                  )}
                </button>

                {restoringBackup && (
                   <span className="text-sm text-orange-700 font-medium animate-pulse">
                     Por favor espere, procesando restauración...
                   </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Factory Reset */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
           <AlertOctagon size={24} className="text-red-600" />
           Zona de Peligro
        </h3>

        {!isAdmin ? (
          <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" size={24} />
              <div>
                <h4 className="text-amber-800 dark:text-amber-300 font-bold mb-2">
                  Acceso Restringido - Solo Administradores
                </h4>
                <p className="text-sm text-amber-700 dark:text-amber-400 mb-2">
                  El restablecimiento de fábrica es una operación crítica reservada exclusivamente para usuarios con rol de <strong>Administrador</strong>.
                </p>
                <p className="text-xs text-amber-600 dark:text-amber-500">
                  Esta función elimina permanentemente todos los datos del sistema. Solo los administradores pueden realizar esta acción.
                </p>
              </div>
            </div>
          </div>
        ) : (
           <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-6">
             <h4 className="text-red-800 dark:text-red-300 font-bold flex items-center gap-2 mb-2">
               <Trash2 size={20} />
               Restablecimiento de Fábrica
             </h4>
             <p className="text-sm text-red-700 dark:text-red-400 mb-4">
               Esta acción eliminará permanentemente todos los registros de asistencias, datos de alumnos y personal docente. 
               La configuración institucional y los usuarios administradores se mantendrán. 
               <span className="font-bold underline ml-1">Esta acción no se puede deshacer.</span>
             </p>

            <div className="border-t border-red-200 dark:border-red-800/50 pt-4">
                {!confirmReset ? (
                <button
                    onClick={() => {
                       setConfirmReset(true);
                       setMasterKeyInput('');
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors w-full md:w-auto justify-center"
                >
                    <AlertOctagon size={18} />
                    Iniciar Proceso de Reset
                </button>
                ) : (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                    ⚠️ Confirmación requerida
                    </p>
                    <label className="block text-xs font-medium text-red-700 dark:text-red-300 mb-1">
                      Ingrese su Clave Maestra de Recuperación para confirmar:
                    </label>
                    <input
                      type="password"
                      value={masterKeyInput}
                      onChange={(e) => setMasterKeyInput(e.target.value)}
                      placeholder="Ingrese Clave Maestra"
                      className="w-full px-3 py-2 border-2 border-red-300 dark:border-red-700 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white mb-2"
                      autoFocus
                    />
                    
                    <div className="flex gap-3">
                        <button
                        onClick={() => {
                           setConfirmReset(false);
                           setMasterKeyInput('');
                        }}
                        className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                        Cancelar
                        </button>
                        <button
                        onClick={handleFactoryReset}
                        disabled={resetting || !masterKeyInput}
                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                        {resetting ? (
                            <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                            Procesando...
                            </>
                        ) : (
                            <>
                            <Trash2 size={18} />
                            Confirmar Reset
                            </>
                        )}
                        </button>
                    </div>
                </div>
                 )}
            </div>
           </div>
        )}
      </div>

      {/* Modal Crear Backup */}
      {showBackupModal && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              Crear Backup del Sistema
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Contraseña del Backup
                </label>
                <input
                  type="password"
                  value={backupPassword}
                  onChange={(e) => setBackupPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                  placeholder="Mínimo 8 caracteres"
                  minLength={8}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                  placeholder="Repite la contraseña"
                  minLength={8}
                />
              </div>
              
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  ⚠️ <strong>Importante:</strong> Guarda esta contraseña en un lugar seguro. 
                  La necesitarás para restaurar el backup.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowBackupModal(false);
                  setBackupPassword('');
                  setConfirmPassword('');
                }}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarCrearBackup}
                disabled={creatingBackup || !backupPassword || !confirmPassword}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Crear Backup
              </button>
            </div>
          </motion.div>
        </div>,
        document.body // Agregamos document.body para evitar el error de Portal
      )}

      {/* Modal RESTAURAR BACKUP (Nuevo) */}
      {showRestoreModal && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
              <Upload size={24} className="text-orange-600" />
              Restaurar Sistema
            </h3>

            {!restoringBackup ? (
              <div className="space-y-4">
                <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                  <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    Archivo seleccionado:
                  </p>
                  <p className="text-base font-bold text-orange-700 dark:text-orange-400 break-all">
                    {selectedBackupFile?.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(selectedBackupFile?.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Contraseña del Backup
                  </label>
                  <input
                    type="password"
                    value={restorePassword}
                    onChange={(e) => setRestorePassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                    placeholder="Ingresa la contraseña para descifrar"
                    autoFocus
                  />
                </div>

                <div className="bg-red-50 dark:bg-red-900/10 border-l-4 border-red-500 p-3">
                  <p className="text-xs text-red-700 dark:text-red-300 font-medium">
                    ⚠️ ADVERTENCIA: Esta acción reemplazará TODOS los datos actuales del sistema. No se puede deshacer.
                  </p>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowRestoreModal(false);
                      setRestorePassword('');
                      setSelectedBackupFile(null);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleConfirmRestore}
                    disabled={!restorePassword}
                    className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold transition-colors disabled:opacity-50"
                  >
                    Restaurar Ahora
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                 <div className="relative w-16 h-16 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
                 </div>
                 <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Restaurando Base de Datos...</h4>
                 <p className="text-sm text-gray-500 mb-4">Verificando integridad y descifrando archivos.</p>
                 <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden mx-auto max-w-[200px]">
                    <div className="bg-orange-500 h-2 rounded-full animate-progress-indeterminate"></div>
                 </div>
              </div>
            )}
          </motion.div>
        </div>,
        document.body
      )}

      {/* Modal PROCESANDO BACKUP (Nuevo) */}
      {showCreatingModal && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-sm w-full shadow-2xl text-center"
          >
            <div className="relative w-20 h-20 mx-auto mb-6">
               <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
               <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
               <Download className="absolute inset-0 m-auto text-emerald-600" size={32} />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Generando Backup
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Por favor espere mientras el sistema cifra y comprime todos los datos. <br/>
              <span className="font-semibold text-emerald-600">Esto puede tomar unos momentos...</span>
            </p>

            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 overflow-hidden">
               <div className="bg-emerald-600 h-2.5 rounded-full animate-pulse w-full"></div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Modal Confirmación Reset Final */}
      {showResetConfirmModal && createPortal(
        <div className="fixed inset-0 bg-red-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl border-4 border-red-600"
          >
            <div className="flex flex-col items-center text-center mb-6">
              <div className="bg-red-100 dark:bg-red-900/50 p-4 rounded-full mb-4 animate-pulse">
                <AlertOctagon size={48} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-2xl font-black text-red-700 dark:text-red-400 uppercase tracking-wide">
                ⚠️ Última Advertencia ⚠️
              </h3>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 mb-8 border border-red-200 dark:border-red-800">
              <p className="text-gray-800 dark:text-gray-200 font-medium mb-4">
                Esta acción es <span className="font-bold text-red-600 underline">IRREVERSIBLE</span>.
              </p>
              <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                Se eliminarán permanentemente:
              </p>
              <ul className="text-left text-sm space-y-2 text-gray-800 dark:text-gray-200 list-disc pl-8 font-semibold">
                <li>Todos los datos de alumnos</li>
                <li>Todo el personal y directivos</li>
                <li>Registros de asistencias completos</li>
                <li>Códigos QR asignados</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 px-6 py-4 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-xl font-bold text-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={executeFactoryReset}
                disabled={resetting}
                className="flex-1 px-6 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-lg shadow-lg shadow-red-500/30 flex items-center justify-center gap-2 transition-all transform hover:scale-105"
              >
                {resetting ? (
                   <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                   <>
                     <Trash2 size={24} />
                     BORRAR TODO
                   </>
                )}
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </motion.div>
  );
};

// --- MAIN COMPONENT ---

export default SistemaSettings;
