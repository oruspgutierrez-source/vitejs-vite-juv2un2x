import React, { useEffect, useState } from 'react';
import { ModuleState } from '../types';
import * as geminiService from '../services/geminiService';
import Spinner from './Spinner';

interface ImagenEditWorkspaceProps {
  state: ModuleState;
  onStateChange: (newState: Partial<ModuleState>) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  onUploadForEditing: (file: File) => void;
  mobileTab?: 'config' | 'chat' | 'gallery';
}

const UploadIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-16 w-16 text-brand-accent"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
    />
  </svg>
);

export const ImagenEditWorkspace: React.FC<ImagenEditWorkspaceProps> = ({
  state,
  onStateChange,
  isGenerating,
  onGenerate,
  onUploadForEditing,
}) => {
  const { originalImage, imageDescription, finalPrompt } = state;
  const [isDescribing, setIsDescribing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (originalImage && !imageDescription && !isDescribing) {
      const generateDescription = async () => {
        setIsDescribing(true);
        try {
          const desc = await geminiService.generateDetailedDescription(
            originalImage.base64,
            originalImage.mimeType
          );
          onStateChange({ imageDescription: desc });
        } catch (e) {
          console.error('Failed to generate description:', e);
          onStateChange({
            imageDescription:
              'No se pudo generar una descripción para esta imagen.',
          });
        } finally {
          setIsDescribing(false);
        }
      };
      generateDescription();
    }
  }, [originalImage, imageDescription, onStateChange, isDescribing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadForEditing(e.target.files[0]);
    }
  };

  const handleDragEvents = (
    e: React.DragEvent<HTMLLabelElement>,
    isEntering: boolean
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(isEntering);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadForEditing(e.dataTransfer.files[0]);
    }
  };

  const renderUploader = () => (
    <div className="h-full flex flex-col items-center justify-center p-4">
      <label
        htmlFor="file-upload-edit"
        className={`flex flex-col items-center justify-center w-full max-w-lg h-80 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300
                ${
                  isDragging
                    ? 'border-brand-accent bg-brand-dark'
                    : 'border-brand-text-secondary hover:border-brand-accent hover:bg-brand-dark'
                }`}
        onDragEnter={(e) => handleDragEvents(e, true)}
        onDragOver={(e) => handleDragEvents(e, true)}
        onDragLeave={(e) => handleDragEvents(e, false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadIcon />
          <p className="mb-2 text-lg text-brand-text-secondary">
            <span className="font-semibold text-white">Sube una imagen</span> o
            arrástrala aquí
          </p>
          <p className="text-xs text-brand-text-secondary">
            PNG, JPG, GIF hasta 4MB
          </p>
        </div>
        <input
          id="file-upload-edit"
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isGenerating}
        />
      </label>
      {isGenerating && !originalImage && (
        <p className="text-brand-accent mt-4 text-center">
          Analizando imagen...
        </p>
      )}
    </div>
  );

  const renderEditingInterface = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 h-full gap-4 p-4">
      {/* Image Preview */}
      <div className="bg-brand-dark rounded-lg flex items-center justify-center overflow-hidden">
        {originalImage ? (
          <img
            src={originalImage.url}
            alt="Imagen para editar"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="text-brand-text-secondary">Vista previa</div>
        )}
      </div>

      {/* Editing Panel */}
      <div className="flex flex-col bg-brand-dark rounded-lg overflow-hidden">
        <div className="p-4 flex-grow overflow-y-auto">
          <h4 className="text-md font-medium text-brand-accent mb-2">
            Descripción IA
          </h4>
          <div className="bg-brand-panel p-3 rounded-lg border border-brand-accent/30 min-h-[8rem] overflow-y-auto text-sm">
            {isDescribing ? (
              <div className="flex justify-center items-center h-full">
                <Spinner className="w-8 h-8" />
              </div>
            ) : (
              <p className="text-brand-text-secondary whitespace-pre-wrap">
                {imageDescription}
              </p>
            )}
          </div>

          <div className="mt-4">
            <h4 className="text-md font-medium text-brand-accent mb-2">
              Tu Visión
            </h4>
            <textarea
              value={finalPrompt}
              onChange={(e) => onStateChange({ finalPrompt: e.target.value })}
              placeholder="Describe cómo quieres transformar la imagen..."
              className="w-full p-3 bg-brand-panel text-white rounded-lg border border-brand-text-secondary/50 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all duration-300 text-sm min-h-[150px]"
              disabled={isGenerating}
            />
          </div>
        </div>
        <div className="p-4 border-t border-brand-panel flex-shrink-0">
          <button
            onClick={onGenerate}
            disabled={isGenerating || !finalPrompt?.trim()}
            className="w-full bg-brand-primary-action text-brand-action-text font-bold py-3 px-4 rounded-lg hover:brightness-110 disabled:bg-brand-text-secondary disabled:text-brand-panel disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            {isGenerating ? (
              <>
                <Spinner className="w-5 h-5 mr-3" />
                Transformando...
              </>
            ) : (
              'Transformar Imagen'
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-brand-dark">
        <h2 className="text-xl font-bold">Editor de Imágenes</h2>
        <p className="text-sm text-brand-text-secondary">
          Sube una imagen o selecciónala de la galería para transformarla con el
          poder de la IA.
        </p>
      </div>
      <div className="flex-grow overflow-y-auto">
        {!originalImage ? renderUploader() : renderEditingInterface()}
      </div>
    </div>
  );
};
