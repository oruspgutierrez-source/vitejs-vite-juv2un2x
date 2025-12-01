import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import Workspace from './components/Workspace';
import { Gallery } from './components/Gallery';
import { WelcomeModal } from './components/WelcomeModal';
import { ImagenEditWorkspace } from './components/ImagenEditWorkspace';
import {
  ModuleType,
  AllModuleStates,
  GeneratedImage,
  ModuleState,
  ChatMessage,
} from './types';
import { loadAppState, saveAppState, clearAppState } from './utils/storage';
import * as geminiService from './services/geminiService';
import { parseErrorMessage } from './utils/helpers';
import { createClient } from '@supabase/supabase-js';

// --- Supabase Client Setup (Safe) ---
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Default initial state
const initialModuleState: ModuleState = {
  images: {},
  chatHistory: [],
  finalPrompt: '',
  mode: 'assistant', // Default mode
};

const initialStates: AllModuleStates = {
  Imagen: { ...initialModuleState },
  Branding: { ...initialModuleState },
  FotoProducto: { ...initialModuleState },
  Fusion: { ...initialModuleState, fusionMode: 'fusion' },
  ImagenEdit: { ...initialModuleState },
};

function App() {
  // --- State Management ---
  const [selectedModule, setSelectedModule] = useState<ModuleType>('Imagen');
  const [moduleStates, setModuleStates] =
    useState<AllModuleStates>(initialStates);
  const [galleryImages, setGalleryImages] = useState<GeneratedImage[]>([]);

  // UI States
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGalleryLoading, setIsGalleryLoading] = useState(false);
  const [mobileTab, setMobileTab] = useState<'config' | 'chat' | 'gallery'>(
    'chat'
  );

  // --- Persistence & Initialization ---
  useEffect(() => {
    // 1. Load Local State
    const { loadedStates, lastModule } = loadAppState();
    if (loadedStates) {
      setModuleStates(loadedStates);
    } else {
      setIsWelcomeModalOpen(true); // Show welcome only on fresh start
    }
    if (lastModule) {
      setSelectedModule(lastModule);
    }

    // 2. Load Gallery from Supabase (if connected)
    fetchGallery();
  }, []);

  // Save state on change
  useEffect(() => {
    saveAppState(moduleStates, selectedModule);
  }, [moduleStates, selectedModule]);

  // --- Database Actions ---
  const fetchGallery = async () => {
    if (!supabase) return;
    try {
      setIsGalleryLoading(true);
      // Assuming a table 'generated_images' exists.
      // If not, this will fail gracefully or return empty.
      const { data, error } = await supabase
        .from('generated_images')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setGalleryImages(
          data.map((img) => ({
            id: img.id,
            base64: img.base64, // Assuming base64 is stored directly (or handle URL)
          }))
        );
      }
    } catch (err) {
      console.warn('Supabase Fetch Error (Ignored if offline):', err);
    } finally {
      setIsGalleryLoading(false);
    }
  };

  const saveToGallery = async (base64: string) => {
    // 1. Local Update (Instant)
    const newImageLocal: GeneratedImage = {
      id: Date.now(), // Temporary ID
      base64: base64,
    };
    setGalleryImages((prev) => [newImageLocal, ...prev]);

    // 2. Database Update
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('generated_images')
        .insert([{ base64: base64 }]) // Adjust column names as needed
        .select();

      if (error) throw error;
      if (data && data[0]) {
        // Update local ID with real DB ID
        setGalleryImages((prev) =>
          prev.map((img) =>
            img.id === newImageLocal.id ? { ...img, id: data[0].id } : img
          )
        );
      }
    } catch (err) {
      console.error('Failed to save to Supabase:', err);
    }
  };

  // --- Actions ---

  const handleStateChange = (newState: Partial<ModuleState>) => {
    setModuleStates((prev) => ({
      ...prev,
      [selectedModule]: { ...prev[selectedModule], ...newState },
    }));
  };

  const handleResetModule = () => {
    if (
      window.confirm(
        '¿Estás seguro de reiniciar este módulo? Se perderá el chat actual.'
      )
    ) {
      setModuleStates((prev) => ({
        ...prev,
        [selectedModule]: { ...initialStates[selectedModule] },
        // Keep fusion mode if in fusion
      }));
    }
  };

  const handleGenerate = async (
    module: ModuleType,
    prompt: string,
    imagesInput: Record<string, string | null>,
    options?: { aspectRatio?: string; fusionStyle?: string }
  ) => {
    if (isGenerating) return;
    setIsGenerating(true);

    try {
      // 1. Prepare Arguments
      let resultBase64: string;
      const aspectRatio = options?.aspectRatio || '1:1';

      // 2. Route to Service
      if (module === 'ImagenEdit') {
        // Should be handled by WorkspaceEdit, but as fallback:
        resultBase64 = await geminiService.editImage(
          prompt,
          imagesInput.originalImage || ''
        );
      } else if (module === 'Fusion') {
        // Fusion Logic
        // If refinement mode, use edit logic
        if (moduleStates.Fusion.fusionMode === 'refinement') {
          resultBase64 = await geminiService.editImage(
            prompt,
            imagesInput.refinementImage || ''
          );
        } else {
          // Full Fusion
          resultBase64 = await geminiService.fuseImages(
            prompt,
            imagesInput as Record<string, string>
          );
        }
      } else {
        // Standard Generation (Text to Image)
        const results = await geminiService.generateImageWithImagen(
          prompt,
          aspectRatio
        );
        resultBase64 = results[0];
      }

      // 3. Success Handling
      await saveToGallery(resultBase64);

      // Add success message to chat
      const successMsg: ChatMessage = {
        role: 'model',
        text: `¡Imagen generada con éxito! La he guardado en tu galería.`,
      };
      handleStateChange({
        chatHistory: [...moduleStates[selectedModule].chatHistory, successMsg],
      });
    } catch (error) {
      console.error('Generation Failed:', error);
      const errorMsg: ChatMessage = {
        role: 'model',
        text: `❌ Error en la generación: ${parseErrorMessage(error)}`,
      };
      handleStateChange({
        chatHistory: [...moduleStates[selectedModule].chatHistory, errorMsg],
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Edit from Gallery
  const handleEditImage = (image: GeneratedImage) => {
    // Switch to Edit Module
    setSelectedModule('ImagenEdit');
    // Set the image as the original
    setModuleStates((prev) => ({
      ...prev,
      ImagenEdit: {
        ...initialStates.ImagenEdit,
        originalImage: {
          base64: image.base64,
          url: `data:image/png;base64,${image.base64}`,
          mimeType: 'image/png',
        },
      },
    }));
    setMobileTab('config'); // Switch view for mobile
  };

  const handleDeleteImages = async (ids: Set<number>) => {
    if (!window.confirm(`¿Eliminar ${ids.size} imágenes permanentemente?`))
      return;

    // 1. Local Delete
    setGalleryImages((prev) => prev.filter((img) => !ids.has(img.id)));

    // 2. DB Delete
    if (supabase) {
      const { error } = await supabase
        .from('generated_images')
        .delete()
        .in('id', Array.from(ids));
      if (error) console.error('Supabase Delete Error:', error);
    }
  };

  // --- Render ---
  return (
    <div className="flex flex-col md:flex-row h-screen bg-black text-white font-sans overflow-hidden">
      {/* 1. Sidebar (Navigation) */}
      <Sidebar
        selectedModule={selectedModule}
        setSelectedModule={setSelectedModule}
      />

      {/* 2. Main Workspace Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Mobile Tabs */}
        <div className="md:hidden flex border-b border-gray-800 bg-gray-900">
          <button
            onClick={() => setMobileTab('config')}
            className={`flex-1 py-3 text-sm font-medium ${
              mobileTab === 'config'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400'
            }`}
          >
            Config
          </button>
          <button
            onClick={() => setMobileTab('chat')}
            className={`flex-1 py-3 text-sm font-medium ${
              mobileTab === 'chat'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setMobileTab('gallery')}
            className={`flex-1 py-3 text-sm font-medium ${
              mobileTab === 'gallery'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400'
            }`}
          >
            Galería
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative">
          {selectedModule === 'ImagenEdit' ? (
            <div
              className={`${
                mobileTab === 'gallery' ? 'hidden' : 'block'
              } h-full`}
            >
              <ImagenEditWorkspace
                state={moduleStates.ImagenEdit}
                onStateChange={handleStateChange}
                isGenerating={isGenerating}
                onGenerate={() =>
                  handleGenerate(
                    'ImagenEdit',
                    moduleStates.ImagenEdit.finalPrompt,
                    {
                      originalImage:
                        moduleStates.ImagenEdit.originalImage?.base64 || null,
                    }
                  )
                }
                onUploadForEditing={(file) => {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const result = e.target?.result as string;
                    handleStateChange({
                      originalImage: {
                        url: result,
                        base64: result.split(',')[1],
                        mimeType: file.type,
                      },
                      imageDescription: '', // Reset description
                    });
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </div>
          ) : (
            <div
              className={`${
                mobileTab === 'gallery' ? 'hidden' : 'block'
              } h-full`}
            >
              <Workspace
                module={selectedModule}
                state={moduleStates[selectedModule]}
                onStateChange={handleStateChange}
                onReset={handleResetModule}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                mobileTab={mobileTab}
              />
            </div>
          )}

          {/* Mobile Gallery View */}
          <div
            className={`md:hidden absolute inset-0 bg-black z-20 ${
              mobileTab === 'gallery' ? 'block' : 'hidden'
            }`}
          >
            <Gallery
              images={galleryImages}
              isLoading={isGalleryLoading}
              onEdit={handleEditImage}
              onDelete={handleDeleteImages}
            />
          </div>
        </div>
      </main>

      {/* 3. Desktop Right Sidebar (Gallery) */}
      <aside className="hidden md:block w-80 border-l border-gray-800 bg-gray-900/50">
        <Gallery
          images={galleryImages}
          isLoading={isGalleryLoading}
          onEdit={handleEditImage}
          onDelete={handleDeleteImages}
        />
      </aside>

      {/* Modals */}
      {isWelcomeModalOpen && (
        <WelcomeModal onClose={() => setIsWelcomeModalOpen(false)} />
      )}
    </div>
  );
}

export default App;
