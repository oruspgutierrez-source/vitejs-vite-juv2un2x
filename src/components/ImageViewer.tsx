import React, { useEffect, useState, useCallback } from 'react';
import { GeneratedImage } from '../types';
import { X, ChevronLeft, ChevronRight, Edit, Trash2 } from 'lucide-react';

interface ImageViewerProps {
  images: GeneratedImage[];
  startIndex: number;
  onClose: () => void;
  onEdit: (image: GeneratedImage) => void;
  onDelete: (image: GeneratedImage) => void;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  startIndex,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);

  const handleNext = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length
    );
  }, [images.length]);

  const handleEdit = () => {
    onEdit(images[currentIndex]);
  };

  const handleDelete = () => {
    if (images.length > 0) {
      onDelete(images[currentIndex]);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleNext, handlePrev, onClose]);

  // Effect to handle when the underlying image array changes (e.g., deletion)
  useEffect(() => {
    if (currentIndex >= images.length) {
      if (images.length === 0) {
        onClose(); // Close if no images are left
      } else {
        setCurrentIndex(images.length - 1); // Go to the new last image
      }
    }
  }, [images, currentIndex, onClose]);

  const currentImage = images[currentIndex];

  if (!currentImage) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      {/* This container now has padding to create a safe area for the image */}
      <div
        className="relative w-full h-full flex items-center justify-center p-4 md:p-8 lg:p-16"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Main Image - constrained by the padded parent to be fully visible */}
        <img
          src={`data:image/png;base64,${currentImage.base64}`}
          alt={`Generated AI ${currentIndex + 1}`}
          className="block max-w-full max-h-full object-contain rounded-lg shadow-2xl"
        />

        {/* Controls - their absolute positioning is relative to the padded container */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors"
          aria-label="Close viewer"
        >
          <X className="h-6 w-6" />
        </button>

        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          </>
        )}

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-4 bg-black bg-opacity-50 rounded-full p-2">
          <span className="text-white text-sm font-semibold px-2">
            {currentIndex + 1} / {images.length}
          </span>
          <button
            onClick={handleEdit}
            className="flex items-center bg-brand-accent hover:brightness-110 text-brand-dark-text font-bold py-2 px-4 rounded-full transition-all text-sm"
          >
            <Edit className="h-5 w-5 mr-2" />
            <span>Editar</span>
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center bg-brand-primary-action hover:brightness-110 text-white font-bold py-2 px-4 rounded-full transition-all text-sm"
          >
            <Trash2 className="h-5 w-5 mr-2" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>
      <style>{`
        .animate-fade-in {
            animation: fadeIn 0.2s ease-in-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
