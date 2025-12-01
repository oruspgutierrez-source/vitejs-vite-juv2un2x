import React, { useState, useCallback, useEffect } from 'react';
import { GeneratedImage } from '../types';
import { Image as ImageIcon, X } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  onUpload: (base64: string | null) => void;
  initialImage?: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  onUpload,
  initialImage,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialImage || null
  );
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  useEffect(() => {
    // This ensures the preview is cleared if the initialImage prop becomes null or undefined
    setImagePreview(initialImage || null);
  }, [initialImage]);

  const handleFileChange = useCallback(
    (file: File | null) => {
      if (file) {
        if (file.size > 4 * 1024 * 1024) {
          // 4MB limit
          alert('File is too large. Please select an image under 4MB.');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setImagePreview(base64String);
          onUpload(base64String);
        };
        reader.readAsDataURL(file);
      }
    },
    [onUpload]
  );

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    handleFileChange(file);
    // BUG FIX: Reset input value to allow re-selecting the same file.
    // This prevents the issue where the onChange event doesn't fire if the same file is chosen again.
    if (e.target) {
      e.target.value = '';
    }
  };

  const onRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImagePreview(null);
    onUpload(null);
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDraggingOver(false);

      // Handle drop from gallery
      const galleryImageData = e.dataTransfer.getData('application/json');
      if (galleryImageData) {
        try {
          const image: GeneratedImage = JSON.parse(galleryImageData);
          if (image && image.base64) {
            const base64String = `data:image/png;base64,${image.base64}`;
            setImagePreview(base64String);
            onUpload(base64String);
            return; // Stop processing
          }
        } catch (error) {
          console.error('Failed to parse dropped image data.', error);
        }
      }

      // Handle drop from local file system
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileChange(e.dataTransfer.files[0]);
        e.dataTransfer.clearData();
      }
    },
    [handleFileChange, onUpload]
  );

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-brand-text-secondary mb-1">
        {label}
      </label>
      <div
        className="mt-1 w-full aspect-square"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div
          className={`relative flex justify-center items-center h-full px-6 pt-5 pb-6 border-2 border-dashed rounded-md cursor-pointer hover:border-brand-accent transition-colors ${
            isDraggingOver
              ? 'border-brand-accent'
              : 'border-brand-text-secondary'
          }`}
        >
          {imagePreview ? (
            <>
              <img
                src={imagePreview}
                alt="Preview"
                className="max-h-full max-w-full object-contain rounded-md"
              />
              <button
                onClick={onRemoveImage}
                aria-label="Remove image"
                className="absolute top-1 right-1 text-brand-action-text bg-brand-dark rounded-full p-1 hover:scale-110 transition-transform z-10 shadow-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </>
          ) : (
            <div className="space-y-1 text-center">
              <ImageIcon className="mx-auto h-12 w-12 text-brand-text-secondary" />
              <p className="text-xs text-brand-text-secondary">
                Drop image here, or click
              </p>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={onFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
