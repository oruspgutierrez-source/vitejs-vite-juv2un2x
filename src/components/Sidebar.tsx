import React, { useState, useRef, useEffect } from 'react';
import { ModuleType } from '../types';
import {
  Sparkles,
  Tag,
  Camera,
  Layers,
  Pencil,
  ChevronDown,
} from 'lucide-react';

interface SidebarProps {
  selectedModule: ModuleType;
  setSelectedModule: (module: ModuleType) => void;
}

const modules: {
  id: ModuleType;
  name: string;
  icon: React.ReactElement<{ className?: string }>;
}[] = [
  {
    id: 'Imagen',
    name: 'Imagen Studio',
    icon: <Sparkles className="h-6 w-6" />,
  },
  {
    id: 'Branding',
    name: 'Branding Studio',
    icon: <Tag className="h-6 w-6" />,
  },
  {
    id: 'FotoProducto',
    name: 'FotoProducto',
    icon: <Camera className="h-6 w-6" />,
  },
  {
    id: 'Fusion',
    name: 'Estudio Fusión',
    icon: <Layers className="h-6 w-6" />,
  },
  {
    id: 'ImagenEdit',
    name: 'Editor de Imágenes',
    icon: <Pencil className="h-6 w-6" />,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  selectedModule,
  setSelectedModule,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeModule =
    modules.find((m) => m.id === selectedModule) || modules[0];

  return (
    <>
      {/* Mobile Top Navbar */}
      <header className="md:hidden w-full bg-brand-panel border-b border-brand-dark p-4 flex items-center justify-between z-50 flex-shrink-0">
        <div className="text-xl font-bold text-white">
          <span className="text-brand-accent">Eikon-</span>
          <span>IA</span>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center space-x-2 bg-brand-dark border border-brand-text-secondary/30 rounded-lg px-3 py-2 text-sm text-white w-48"
          >
            <span className="text-brand-accent">
              {React.cloneElement(activeModule.icon, { className: 'h-5 w-5' })}
            </span>
            <span className="truncate flex-1 text-left">
              {activeModule.name}
            </span>
            <ChevronDown className="h-4 w-4 ml-auto" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-brand-panel border border-brand-text-secondary/30 rounded-xl shadow-2xl overflow-hidden animate-fade-in">
              {modules.map((module) => {
                const isSelected = selectedModule === module.id;
                const isEdit = module.id === 'ImagenEdit';
                return (
                  <button
                    key={module.id}
                    onClick={() => {
                      setSelectedModule(module.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center space-x-3 transition-colors ${
                      isSelected
                        ? 'bg-brand-dark/50 ' +
                          (isEdit
                            ? 'text-brand-action-text'
                            : 'text-brand-accent')
                        : 'text-brand-text-secondary hover:bg-brand-dark hover:text-white'
                    }`}
                  >
                    {React.cloneElement(module.icon, { className: 'h-5 w-5' })}
                    <span className={isSelected ? 'font-semibold' : ''}>
                      {module.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex w-16 md:w-64 bg-brand-panel p-2 md:p-4 flex-col border-r border-brand-dark">
        <div className="hidden md:block text-4xl font-bold text-white text-center pt-4">
          <span className="text-brand-accent">Eikon-</span>
          <span>IA</span>
        </div>
        <div className="flex flex-col space-y-6 mt-20">
          {modules.map((module) => {
            const isActive = selectedModule === module.id;
            const isEditModule = module.id === 'ImagenEdit';

            let buttonClass =
              'flex items-center space-x-3 p-3 rounded-lg text-left transition-colors duration-200 w-full ';

            if (isActive) {
              if (isEditModule) {
                // Using brand-action-text (Atomic Orange/Yellow) instead of generic yellow-400
                buttonClass +=
                  'bg-brand-action-text text-brand-dark-text font-semibold shadow-lg shadow-brand-action-text/20';
              } else {
                // Standard Brand Teal style for generative modules
                buttonClass +=
                  'bg-brand-accent text-brand-dark-text font-semibold shadow-lg shadow-brand-accent/20';
              }
            } else {
              buttonClass +=
                'text-brand-text-secondary hover:bg-brand-dark hover:text-white';
            }

            return (
              <button
                key={module.id}
                onClick={() => setSelectedModule(module.id)}
                className={buttonClass}
              >
                {module.icon}
                <span className="hidden md:inline">{module.name}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </>
  );
};
