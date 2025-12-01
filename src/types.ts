export interface EditableImage {
  url: string;
  base64: string;
  mimeType: string;
}

export type ModuleType =
  | 'Imagen'
  | 'Branding'
  | 'FotoProducto'
  | 'Fusion'
  | 'ImagenEdit';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GeneratedImage {
  id: number;
  base64: string;
}

export interface ModuleState {
  images: Record<string, string | null>;
  chatHistory: ChatMessage[];
  finalPrompt: string;
  // Propiedades opcionales para Fusion
  fusionMode?: 'fusion' | 'refinement';
  refinementImage?: string | null;
  refinementAsset?: string | null;
  proactiveQuestionAskedForRefinementAsset?: boolean;
  // Propiedades opcionales para ImagenEdit
  originalImage?: EditableImage | null;
  imageDescription?: string;
  // Estado del modo (Creativo vs Asistente)
  mode?: 'creative' | 'assistant';
}

export type AllModuleStates = Record<ModuleType, ModuleState>;
