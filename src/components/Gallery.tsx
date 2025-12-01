import React, { useState } from 'react';
import { GeneratedImage } from '../types';
import { ImageViewer } from './ImageViewer';
import Spinner from './Spinner';
import { Download, CheckSquare, Trash2, Check, X } from 'lucide-react';

// These would be in the global scope when loaded from CDN
declare const JSZip: any;
declare const saveAs: any;

interface GalleryProps {
  images: GeneratedImage[];
  isLoading: boolean;
  onEdit: (image: GeneratedImage) => void;
  onDelete: (ids: Set<number>) => void;
}

export const Gallery: React.FC<GalleryProps> = ({
  images,
  isLoading,
  onEdit,
  onDelete,
}) => {
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    index: number | null;
  }>({ isOpen: false, index: null });
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedImageIds, setSelectedImageIds] = useState<Set<number>>(
    new Set()
  );

  const handleDownloadSelected = async () => {
    if (selectedImageIds.size === 0) return;

    if (selectedImageIds.size === 1) {
      // Handle single image download
      const singleImageId = selectedImageIds.values().next().value;
      const imageToDownload = images.find((img) => img.id === singleImageId);

      if (imageToDownload) {
        try {
          const response = await fetch(
            `data:image/png;base64,${imageToDownload.base64}`
          );
          const blob = await response.blob();
          saveAs(blob, `VisionProducto_AI_image.png`);
        } catch (error) {
          console.error('Failed to download single image:', error);
          alert('Could not download the image. Please try again.');
        }
      }
    } else {
      // Handle multiple images download (ZIP)
      const zip = new JSZip();
      const imagesToDownload = images.filter((img) =>
        selectedImageIds.has(img.id)
      );

      imagesToDownload.forEach((image, index) => {
        zip.file(`image_${index + 1}.png`, image.base64, { base64: true });
      });

      try {
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'VisionProducto_AI_Selection.zip');
      } catch (error) {
        console.error('Failed to generate zip file:', error);
        alert('Could not create the zip file. Please try again.');
      }
    }

    // Exit selection mode after download
    setIsSelectionMode(false);
    setSelectedImageIds(new Set());
  };

  const handleDeleteSelected = () => {
    if (selectedImageIds.size === 0) return;
    onDelete(selectedImageIds);
    setIsSelectionMode(false);
    setSelectedImageIds(new Set());
  };

  const handleImageClick = (index: number) => {
    if (!isSelectionMode) {
      setViewerState({ isOpen: true, index });
    } else {
      toggleImageSelection(images[index].id);
    }
  };

  const handleCloseViewer = () => {
    setViewerState({ isOpen: false, index: null });
  };

  const handleEditFromViewer = (image: GeneratedImage) => {
    onEdit(image);
    handleCloseViewer();
  };

  const handleDeleteFromViewer = (image: GeneratedImage) => {
    onDelete(new Set([image.id]));
    handleCloseViewer();
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    image: GeneratedImage
  ) => {
    if (isSelectionMode) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/json', JSON.stringify(image));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode((prev) => !prev);
    setSelectedImageIds(new Set()); // Reset selection
  };

  const toggleImageSelection = (id: number) => {
    setSelectedImageIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelectedImageIds(new Set(images.map((img) => img.id)));
  };

  const renderHeader = () => {
    if (isSelectionMode) {
      const selectedCount = selectedImageIds.size;
      return (
        <div className="flex items-center space-x-2">
          {selectedCount > 0 ? (
            <button
              onClick={() => setSelectedImageIds(new Set())}
              className="bg-gray-200 hover:bg-gray-400 text-black text-xs font-semibold py-1 px-2 rounded-lg transition-colors"
            >
              Ninguno
            </button>
          ) : (
            <button
              onClick={selectAll}
              className="bg-gray-200 hover:bg-gray-400 text-black text-xs font-semibold py-1 px-2 rounded-lg transition-colors"
            >
              Seleccionar Todo
            </button>
          )}

          <button
            onClick={handleDownloadSelected}
            disabled={selectedCount === 0}
            title="Descargar imágenes seleccionadas"
            className="bg-yellow-400 text-black font-bold hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed text-xs py-1 px-2 rounded-lg transition-all flex items-center space-x-1"
          >
            <Download className="h-4 w-4" />
            <span>{selectedCount}</span>
          </button>

          <button
            onClick={handleDeleteSelected}
            disabled={selectedCount === 0}
            title="Eliminar imágenes seleccionadas"
            className="bg-brand-primary-action text-white font-bold hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-xs py-1 px-2 rounded-lg transition-all flex items-center space-x-1"
          >
            <Trash2 className="h-4 w-4" />
            <span>{selectedCount}</span>
          </button>

          <button
            onClick={toggleSelectionMode}
            title="Salir del modo de selección"
            className="bg-gray-200 hover:bg-gray-400 text-black text-xs font-bold py-1 px-2 rounded-lg transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }

    return (
      <button
        onClick={toggleSelectionMode}
        disabled={images.length === 0}
        className="flex items-center space-x-2 bg-gray-200 hover:bg-gray-400 text-black text-xs font-semibold py-1 px-2 rounded-lg transition-colors disabled:opacity-50"
      >
        <CheckSquare className="h-4 w-4" />
        <span>Seleccionar</span>
      </button>
    );
  };

  return (
    <>
      <div className="h-full flex flex-col relative">
        <div className="p-4 flex justify-between items-center bg-gray-300 border-b border-gray-400">
          <h3 className="text-lg font-bold text-black">Galería</h3>
          {renderHeader()}
        </div>

        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
          {isLoading && images.length === 0 && (
            <div className="absolute inset-0 bg-brand-panel bg-opacity-75 flex items-center justify-center z-10">
              <div className="flex flex-col items-center">
                <Spinner className="w-10 h-10 text-brand-accent mb-4" />
                <p className="text-white">Materializando tu visión...</p>
              </div>
            </div>
          )}
          <div className="relative h-full">
            {isLoading && images.length > 0 && (
              <div className="absolute inset-0 bg-brand-panel bg-opacity-50 flex items-center justify-center z-20 rounded-lg">
                <Spinner className="w-10 h-10 text-brand-accent" />
              </div>
            )}
            {images.length === 0 && !isLoading ? (
              <div className="flex items-center justify-center h-full text-center text-brand-text-secondary">
                <p>Tus imágenes generadas aparecerán aquí.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-4">
                {images.map((image, index) => {
                  const isSelected = selectedImageIds.has(image.id);
                  return (
                    <div
                      key={image.id}
                      className={`group relative rounded-lg overflow-hidden cursor-pointer transition-all duration-200 aspect-square ${
                        isSelected ? 'ring-4 ring-brand-accent' : ''
                      }`}
                      onClick={() =>
                        isSelectionMode
                          ? toggleImageSelection(image.id)
                          : handleImageClick(index)
                      }
                      onDragStart={(e) => handleDragStart(e, image)}
                      draggable={!isSelectionMode}
                    >
                      <img
                        src={`data:image/png;base64,${image.base64}`}
                        alt="Generated AI"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        draggable="false"
                      />

                      {isSelectionMode ? (
                        <div
                          className={`absolute inset-0 flex items-start justify-start p-2 ${
                            isSelected
                              ? 'bg-brand-accent bg-opacity-30'
                              : 'bg-black bg-opacity-10 group-hover:bg-opacity-30'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-sm border-2 ${
                              isSelected
                                ? 'bg-brand-accent border-brand-accent'
                                : 'bg-brand-dark bg-opacity-50 border-white'
                            } flex items-center justify-center`}
                          >
                            {isSelected && (
                              <Check className="h-4 w-4 text-white" />
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center p-2 text-center">
                          <p className="text-white font-bold opacity-0 group-hover:opacity-100 text-sm">
                            Ver Imagen
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      {viewerState.isOpen && viewerState.index !== null && (
        <ImageViewer
          images={images}
          startIndex={viewerState.index}
          onClose={handleCloseViewer}
          onEdit={handleEditFromViewer}
          onDelete={handleDeleteFromViewer}
        />
      )}
    </>
  );
};
