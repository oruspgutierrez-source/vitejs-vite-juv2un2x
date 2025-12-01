import React from 'react';

interface WelcomeModalProps {
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-brand-panel rounded-xl shadow-2xl p-8 max-w-2xl w-full border border-brand-accent/20 transform transition-all animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-3xl font-bold text-center mb-4">
          ¡Bienvenido a <span className="text-brand-accent">Eikon-IA</span>!
        </h2>
        <p className="text-brand-text-secondary text-center mb-6">
          Tu suite creativa impulsada por IA para generar, editar y fusionar
          imágenes de calidad profesional.
        </p>

        <div className="space-y-4 text-left">
          <p>Estas son las herramientas a tu disposición:</p>
          <ul className="list-disc list-inside space-y-2 text-brand-text-secondary">
            <li>
              <strong className="text-white">Imagen Studio:</strong> Genera
              imágenes únicas a partir de descripciones detalladas.
            </li>
            <li>
              <strong className="text-white">Branding Studio:</strong> Crea
              mockups profesionales para tu marca subiendo tu logo.
            </li>
            <li>
              <strong className="text-white">FotoProducto:</strong> Transforma
              tus fotos de producto en escenas espectaculares.
            </li>
            <li>
              <strong className="text-white">Estudio Fusión:</strong> Combina
              hasta cuatro imágenes para crear una composición artística y
              cohesiva.
            </li>
            <li>
              <strong className="text-white">Editor de Imágenes:</strong> Sube
              cualquier imagen y modifícala con instrucciones de texto.
            </li>
          </ul>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={onClose}
            className="bg-brand-accent text-brand-dark-text font-bold py-3 px-8 rounded-lg hover:brightness-110 transition-all duration-200"
          >
            Comenzar a Crear
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
