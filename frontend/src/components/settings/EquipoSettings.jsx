/* eslint-disable no-unused-vars */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'react-hot-toast';
import { X, LogOut, ClipboardList, Trash2, Save, AlertCircle, Server, Lock, Building2, Smartphone } from 'lucide-react';

const EquipoSettings = ({ equipos, loading, onApprove, onDelete, serverInfo }) => {
  const [showQR, setShowQR] = useState(false);
  const [customUrl, setCustomUrl] = useState('');

  // Obtener IP e Inyectar Puerto Dinámico Actual (si existe)
  const ipv4 = serverInfo?.ips?.[0] || 'localhost';
  const urlParams = new URLSearchParams(window.location.search);
  const hashMatch = window.location.hash.match(/apiPort=(\d+)/);
  const port = urlParams.get('apiPort') || (hashMatch ? hashMatch[1] : sessionStorage.getItem('dynamic_api_port')) || '5000';

  const httpsPort = parseInt(port) + 1;

  // URLs para Vinculación
  const scannerUrl = `https://${ipv4}:${httpsPort}/mobile-scanner.html`;
  
  let qrData = scannerUrl;
  if (customUrl.trim() !== '') {
    const cleanUrl = customUrl.trim().replace(/\/+$/, ''); // Quitar slash final si lo hay
    qrData = cleanUrl.endsWith('.html') ? cleanUrl : `${cleanUrl}/mobile-scanner.html`;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-6"
    >
      <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Server size={24} className="text-blue-600" />
            Gestión de Equipos y Red
          </h3>
          <p className="text-sm text-gray-500 mt-1">Administra los dispositivos que pueden acceder al sistema en la red interna.</p>
        </div>
        <button
          onClick={() => setShowQR(true)}
          className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
        >
          <Smartphone size={16} />
          Vincular Celular
        </button>
      </div>

      {/* Info Servidor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-xl">
          <h4 className="text-blue-900 dark:text-blue-200 font-bold flex items-center gap-2 mb-2">
            <Building2 size={18} />
            Información del Servidor
          </h4>
          <div className="space-y-1">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <span className="font-semibold">Hostname:</span> {serverInfo?.hostname}
            </p>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <span className="font-semibold">IPs Locales:</span> {serverInfo?.ips?.join(', ')}
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 italic">
              Use estas IPs para configurar los clientes en la misma red.
            </p>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-xl">
          <h4 className="text-green-900 dark:text-green-200 font-bold flex items-center gap-2 mb-2">
            <AlertCircle size={18} />
            Estado de Seguridad
          </h4>
          <p className="text-sm text-green-800 dark:text-green-300">
            {equipos.some(e => e.aprobado) 
              ? '✅ Control de acceso IP activado.' 
              : '⚠️ Todos los equipos pueden conectar (Modo Setup).'}
          </p>
          <p className="text-xs text-green-700 dark:text-green-400 mt-1">
            Al aprobar el primer equipo, el acceso se restringirá solo a los aprobados.
          </p>
        </div>
      </div>

      {/* Tabla Equipos */}
      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">Dispositivo</th>
              <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">IP / OS</th>
              <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">Estado</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-gray-100">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {equipos.length > 0 ? (
              equipos.map((eq) => (
                <tr key={eq.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/30 ${
                  !eq.aprobado ? 'bg-yellow-50 dark:bg-yellow-900/10 border-l-4 border-yellow-500' : ''
                }`}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 dark:text-gray-100">{eq.nombre || 'PC sin nombre'}</div>
                    <div className="text-xs text-gray-500">{eq.hostname || 'Desconocido'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-900 dark:text-gray-100">{eq.ip}</div>
                    <div className="text-xs text-gray-500">{eq.os || 'N/A'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      eq.aprobado 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    }`}>
                      {eq.aprobado ? 'Aprobado' : 'Pendiente'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => onApprove(eq.id, !eq.aprobado)}
                      className={`p-1.5 rounded-md transition-colors ${
                        eq.aprobado 
                          ? 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20' 
                          : 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                      }`}
                      title={eq.aprobado ? 'Revocar Acceso' : 'Aprobar Equipo'}
                    >
                      {eq.aprobado ? <LogOut size={16} /> : <Save size={16} />}
                    </button>
                    <button
                      onClick={() => onDelete(eq.id)}
                      className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                  {loading ? 'Cargando equipos...' : 'No hay equipos registrados.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL QR PREMIUM */}
      {showQR && createPortal(
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-2 sm:p-4"
          onClick={() => setShowQR(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden relative border border-gray-100 dark:border-gray-700 max-h-[95vh] flex flex-col"
          >
            {/* Header con gradiente */}
            <div className="bg-gradient-to-r from-sky-500 to-indigo-600 p-5 text-white relative shrink-0">
              <button 
                onClick={() => setShowQR(false)} 
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl">
                  <Smartphone size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Vincular Móvil</h3>
                  <p className="text-sky-100 text-[10px] uppercase tracking-wider font-semibold">Escáner Web SAE</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
              {/* QR Code Section */}
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-2xl shadow-md border-2 border-sky-50 overflow-hidden mb-3">
                  <QRCodeSVG value={qrData} size={180} level="H" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-1">
                    Cámara del Celular
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight">
                    Escanea para abrir el lector de asistencia
                  </p>
                </div>
              </div>

              {/* URL & Action Section */}
              <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3">
                <div className="space-y-2 mb-3">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">URL Externa (Cloudflare/Tailscale)</label>
                  <input
                    type="text"
                    placeholder="Ej: https://mi-colegio.com/mobile-scanner.html"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="w-full text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 p-2.5 rounded-lg text-sky-600 font-mono outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900 transition-all"
                  />
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-tight">Pega tu URL pública aquí para que el QR se actualice mágicamente.</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enlace Local</span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                    <Lock size={10} /> LOCAL
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex-1 font-mono text-xs text-sky-600 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 p-3 rounded-xl truncate opacity-70">
                    {scannerUrl}
                  </div>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(scannerUrl);
                      toast.success('URL copiada al portapapeles');
                    }}
                    className="p-3 bg-sky-100 text-sky-600 hover:bg-sky-200 rounded-xl transition-colors"
                    title="Copiar URL"
                  >
                    <ClipboardList size={18} />
                  </button>
                </div>

                <div className="flex gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl">
                  <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed">
                    <strong>Importante:</strong> Al entrar, verás un aviso de seguridad. Toca en <strong>"Opciones avanzadas"</strong> y luego en <strong>"Acceder a sitio no seguro"</strong> para activar la cámara.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowQR(false)}
                className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </motion.div>
  );
};

export default EquipoSettings;
