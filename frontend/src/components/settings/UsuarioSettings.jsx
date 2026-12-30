/* eslint-disable no-unused-vars */
import React from 'react';
import { motion } from 'framer-motion';
import UserPhoto from './UserPhoto';
import { User, Users, Camera, Plus, Trash2, Edit } from 'lucide-react';

const UsuarioSettings = ({ usuarios, loadingUsers, showUserModal, setShowUserModal, newUser, setNewUser, handleCreateUser, handleDeleteUser, fetchUsuarios, handlePhotoUpload, handleNewUserPhotoChange, setIsEditingUser, setEditingUserId }) => {
  const fileInputRef = React.useRef(null);
  const [uploadingUserId, setUploadingUserId] = React.useState(null);

  const onCameraClick = (userId) => {
    setUploadingUserId(userId);
    fileInputRef.current.click();
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file && uploadingUserId) {
      handlePhotoUpload(uploadingUserId, file);
    }
    e.target.value = ''; // Reset
  };

  return (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-6"
  >
    {/* Hidden File Input */}
    <input 
      type="file" 
      ref={fileInputRef} 
      className="hidden" 
      accept="image/*"
      onChange={onFileChange} 
    />

    <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-4">
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Users size={24} className="text-blue-600" />
          Gestión de Usuarios
        </h3>
        <p className="text-sm text-gray-500 mt-1">Control de acceso y roles para administradores y operadores.</p>
      </div>
      <button
        onClick={() => setShowUserModal(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
      >
        <Plus size={16} />
        Crear Usuario
      </button>
    </div>

    {/* Tabla Usuarios */}
    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 dark:bg-gray-900/50">
          <tr>
            <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">Usuario</th>
            <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">Rol</th>
            <th className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">Cargo</th>
            <th className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-gray-100">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {usuarios.length > 0 ? (
            usuarios.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative group/avatar cursor-pointer" onClick={() => onCameraClick(user.id)}>
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-300 dark:border-gray-600">
                        {user.foto_path ? (
                          <UserPhoto fotoPath={user.foto_path} nombres={user.nombres} size="sm" />
                        ) : (
                          <User size={24} className="text-gray-400" />
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                         <Camera size={16} className="text-white" />
                      </div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">{user.nombres} {user.apellidos}</div>
                      <div className="text-xs text-blue-600 dark:text-blue-400 font-bold">{user.username || 'Sin Usuario'}</div>
                      <div className="text-[10px] text-gray-500">{user.email || 'Sin Email'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    user.rol === 'admin' 
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' 
                      : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  }`}>
                    {user.rol === 'admin' ? 'Administrador' : 'Operador'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                  {user.cargo || '-'}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => {
                      setNewUser({
                        ...user,
                        password: '' // No cargar password actual por seguridad
                      });
                      setShowUserModal(true);
                      setIsEditingUser(true);
                      setEditingUserId(user.id);
                    }}
                    className="text-blue-500 hover:text-blue-700 p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                    title="Editar Usuario"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                    title="Eliminar Usuario"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                {loadingUsers ? 'Cargando usuarios...' : 'No hay usuarios registrados.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>


  </motion.div>
  );
};

// --- SUBCOMPONENT: Control Academico Settings ---

export default UsuarioSettings;
