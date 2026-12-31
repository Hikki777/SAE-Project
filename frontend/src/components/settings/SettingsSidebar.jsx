/* eslint-disable no-unused-vars */
import React from 'react';
import { Building2, FileText, Server, Trash2, Users } from 'lucide-react';

const tabs = [
  { id: 'institucion', label: 'Institucional', icon: Building2 },
  { id: 'usuarios', label: 'Gestión de Usuarios', icon: Users },
  { id: 'equipos', label: 'Red / Equipos', icon: Server },
  { id: 'configuracion-academica', label: 'Configuración Académica', icon: FileText },
  { id: 'academico', label: 'Control Académico', icon: FileText },
  { id: 'sistema', label: 'Sistema y Reset', icon: Trash2 },
];

export default function SettingsSidebar({ activeTab, setActiveTab }) {
  return (
    <div className="md:w-64 flex-shrink-0">
      <nav className="space-y-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-blue-600 dark:text-blue-300' : 'text-gray-400'} />
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
