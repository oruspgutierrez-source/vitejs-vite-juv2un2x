import { AllModuleStates, ModuleType } from '../types';

const STORAGE_KEY = 'eikon_app_state';
const LAST_MODULE_KEY = 'eikon_last_module';

// Helper to check local storage availability
const isStorageAvailable = () => {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};

const sanitizeStateForStorage = (state: AllModuleStates): AllModuleStates => {
  const sanitized: AllModuleStates = JSON.parse(JSON.stringify(state)); // Deep copy

  Object.keys(sanitized).forEach((key) => {
    const moduleKey = key as ModuleType;
    const mod = sanitized[moduleKey];

    // 1. Sanitize 'images' record
    if (mod.images) {
      Object.keys(mod.images).forEach((imgKey) => {
        const imgData = mod.images[imgKey];
        if (imgData && imgData.length > 500000) {
          // Limit roughly 500KB per image string
          mod.images[imgKey] = null; // Clear huge images to prevent quota crash
        }
      });
    }

    // 2. Sanitize specific fields (Fusion, Edit)
    if (mod.refinementImage && mod.refinementImage.length > 500000)
      mod.refinementImage = null;
    if (mod.refinementAsset && mod.refinementAsset.length > 500000)
      mod.refinementAsset = null;
    if (mod.originalImage && mod.originalImage.base64.length > 500000) {
      mod.originalImage = null;
    }
  });

  return sanitized;
};

export const saveAppState = (
  moduleStates: AllModuleStates,
  selectedModule: ModuleType
) => {
  if (!isStorageAvailable()) return;

  try {
    // Try saving full state first
    const serializedState = JSON.stringify(moduleStates);
    localStorage.setItem(STORAGE_KEY, serializedState);
    localStorage.setItem(LAST_MODULE_KEY, selectedModule);
  } catch (error) {
    // console.warn('LocalStorage quota exceeded. Attempting sanitized save.', error);
    // Fallback: Save sanitized state (removes heavy images, keeps text)
    try {
      const sanitizedState = sanitizeStateForStorage(moduleStates);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizedState));
      localStorage.setItem(LAST_MODULE_KEY, selectedModule);
    } catch (retryError) {
      console.error(
        'Critical storage failure even after sanitization',
        retryError
      );
      // Last resort: Clear key to avoid broken state loop
      localStorage.removeItem(STORAGE_KEY);
    }
  }
};

export const loadAppState = (): {
  loadedStates: AllModuleStates | null;
  lastModule: ModuleType | null;
} => {
  if (!isStorageAvailable()) return { loadedStates: null, lastModule: null };

  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    const lastModule = localStorage.getItem(
      LAST_MODULE_KEY
    ) as ModuleType | null;

    if (savedState) {
      return {
        loadedStates: JSON.parse(savedState),
        lastModule: lastModule,
      };
    }
  } catch (error) {
    console.error('Failed to load app state', error);
    // If data is corrupted, clear it to prevent app crash loop
    localStorage.removeItem(STORAGE_KEY);
  }

  return { loadedStates: null, lastModule: null };
};

export const clearAppState = () => {
  if (!isStorageAvailable()) return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LAST_MODULE_KEY);
};
