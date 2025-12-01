import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { ModuleType, ModuleState } from '../types';
import { ImageUploader } from './ImageUploader';
import { ChatAssistant } from './ChatAssistant';
import * as geminiService from '../services/geminiService';
import {
  moduleConfigs,
  fusionRecipes,
  fusionStyleDescriptions,
  mockupCategories,
  fotoProductoSceneCategories,
  cameraAngleOptions,
  lightingTechniqueOptions,
  aspectRatioOptions,
  botPersonalityFreeform,
} from '../constants/appConfig';

interface WorkspaceProps {
  module: ModuleType;
  state: ModuleState;
  onStateChange: (newState: Partial<ModuleState>) => void;
  onReset: () => void;
  onGenerate: (
    module: ModuleType,
    prompt: string,
    images: Record<string, string | null>,
    options?: { aspectRatio?: string; fusionStyle?: string }
  ) => void;
  isGenerating: boolean;
  mobileTab: 'config' | 'chat' | 'gallery';
}

const IconReset = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h5M20 20v-5h-5M4 4l16 16"
    />
  </svg>
);

type FloatingDropdownState = {
  id: string;
  rect: DOMRect;
  direction: 'up' | 'down';
};
// Added variant to support custom tooltip colors
type FloatingTooltipState = {
  content: string;
  rect: DOMRect;
  variant?: 'default' | 'warning';
};

export const Workspace: React.FC<WorkspaceProps> = ({
  module,
  state,
  onStateChange,
  onReset,
  onGenerate,
  isGenerating,
  mobileTab,
}) => {
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [fusionStyle, setFusionStyle] = useState('Editorial');

  const [promptToInject, setPromptToInject] = useState<string>('');
  const [floatingDropdown, setFloatingDropdown] =
    useState<FloatingDropdownState | null>(null);
  const [floatingTooltip, setFloatingTooltip] =
    useState<FloatingTooltipState | null>(null);

  const scrollablePanelRef = useRef<HTMLDivElement>(null);
  const dropdownTriggerRefs = useRef<{
    [key: string]: HTMLButtonElement | null;
  }>({});
  const floatingDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isClickInsideFloating =
        floatingDropdownRef.current &&
        floatingDropdownRef.current.contains(target);

      let isClickInsideTrigger = false;
      if (floatingDropdown) {
        const trigger = dropdownTriggerRefs.current[floatingDropdown.id];
        if (trigger && trigger.contains(target)) isClickInsideTrigger = true;
      }

      if (!isClickInsideFloating && !isClickInsideTrigger)
        setFloatingDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [floatingDropdown]);

  const handleDropdownToggle = (
    e: React.MouseEvent<HTMLButtonElement>,
    id: string,
    direction: 'up' | 'down'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (floatingDropdown?.id === id) {
      setFloatingDropdown(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      setFloatingDropdown({ id, rect, direction });
    }
  };

  if (module === 'ImagenEdit') return null;

  const config = moduleConfigs[module];

  const handleImageUpload = useCallback(
    (key: string, base64: string | null) => {
      onStateChange({
        images: { ...state.images, [key]: base64 },
        chatHistory: [],
      });
    },
    [state.images, onStateChange]
  );

  const setFinalPrompt = useCallback(
    (prompt: string) => {
      onStateChange({ finalPrompt: prompt });
    },
    [onStateChange]
  );

  const setChatHistory = useCallback(
    (history: any) => {
      onStateChange({ chatHistory: history });
    },
    [onStateChange]
  );

  const canGenerate = () => {
    if (isGenerating) return false;
    if (!state.chatHistory || state.chatHistory.length === 0) return false;

    const lastMessage = state.chatHistory[state.chatHistory.length - 1];
    // More flexible check for generation readiness
    return (
      lastMessage &&
      lastMessage.role === 'model' &&
      (lastMessage.text.includes('¿Procedemos con la generación') ||
        lastMessage.text.includes('Procedemos con la generación') ||
        lastMessage.text.includes('generación de la imagen?'))
    );
  };

  const isReadyToGenerate = canGenerate();

  const handleGenerateClick = () => {
    if (isReadyToGenerate) {
      const imagesToUse =
        module === 'Fusion' && state.fusionMode === 'refinement'
          ? { refinementImage: state.refinementImage }
          : state.images;

      let promptForGeneration = state.finalPrompt;

      if (module === 'Fusion' && state.fusionMode !== 'refinement') {
        const style = fusionStyle || 'Editorial';
        const recipe = fusionRecipes[style];

        const freeformKeywords = [
          'libre',
          'creatividad',
          'sorpréndeme',
          'tuya',
          'propuesta',
        ];
        const isFreeform = freeformKeywords.some((kw) =>
          state.finalPrompt.trim().toLowerCase().includes(kw)
        );

        if (isFreeform) {
          promptForGeneration = `USER PROMPT: [Creative Freedom Requested]\n\n---\n\nFUSION DIRECTIVES:\n${recipe}`;
        } else {
          promptForGeneration = `USER PROMPT: ${state.finalPrompt}\n\n---\n\nFUSION DIRECTIVES:\n${recipe}`;
        }
      }
      onGenerate(module, promptForGeneration, imagesToUse, {
        aspectRatio,
        fusionStyle,
      });
    }
  };

  const handleResetClick = () => {
    onReset();
  };

  const handleModeChange = (newMode: 'creative' | 'assistant') => {
    // Keep images when switching modes to improve UX, but clear chat history as context changes.
    onStateChange({
      mode: newMode,
      chatHistory: [],
      finalPrompt: '',
    });
  };

  const imagesForContext: string[] | null = (() => {
    if (module === 'Fusion' && state.fusionMode === 'refinement') {
      const images: string[] = [];
      if (state.refinementImage) images.push(state.refinementImage);
      if (state.refinementAsset) images.push(state.refinementAsset);
      return images.length > 0 ? images : null;
    }
    const singleImage =
      (module === 'Branding' || module === 'FotoProducto') &&
      Object.values(state.images).find((img) => img)
        ? state.images.sceneToEdit ||
          state.images.referenceAsset ||
          state.images.product
        : null;
    return singleImage ? [singleImage] : null;
  })();

  const getSystemInstruction = () => {
    if (module === 'Fusion') {
      if (state.fusionMode === 'refinement') {
        if (state.refinementAsset) {
          return "Eres 'El Director Creativo'. Ayuda al usuario a fusionar la imagen base y el nuevo activo. Pregunta final: '¿Procedemos con la generación de la imagen?'";
        }
        return botPersonalityFreeform;
      }
      return moduleConfigs.Fusion.botPersonality;
    }

    // For all other modules, use the state.mode
    const currentMode = state.mode;

    if (module === 'Branding') {
      return currentMode === 'creative'
        ? botPersonalityFreeform
        : moduleConfigs.Branding.botPersonalityAssistant;
    }
    if (module === 'FotoProducto') {
      const fotoConfig = moduleConfigs.FotoProducto;
      return currentMode === 'creative'
        ? fotoConfig.botPersonalityCreative
        : fotoConfig.botPersonalityAssistant;
    }
    if (module === 'Imagen') {
      const imagenConfig = moduleConfigs.Imagen;
      return currentMode === 'creative'
        ? imagenConfig.botPersonalityCreative
        : imagenConfig.botPersonalityAssistant;
    }
    return '';
  };

  const getCurrentMode = () => {
    if (module === 'Fusion') return state.fusionMode;
    return state.mode;
  };

  const getRatioVisuals = (ratio: string) => {
    switch (ratio) {
      case '1:1':
        return {
          label: 'Cuadrado',
          description: 'Instagram / Avatar',
          style: { width: '14px', height: '14px' },
        };
      case '16:9':
        return {
          label: 'Horizontal',
          description: 'YouTube / Web',
          style: { width: '18px', height: '10px' },
        };
      case '9:16':
        return {
          label: 'Vertical',
          description: 'Stories / Reels',
          style: { width: '10px', height: '18px' },
        };
      case '4:3':
        return {
          label: 'Clásico',
          description: 'TV / Foto',
          style: { width: '16px', height: '12px' },
        };
      case '3:4':
        return {
          label: 'Retrato',
          description: 'Pinterest / Guías',
          style: { width: '12px', height: '16px' },
        };
      default:
        return {
          label: ratio,
          description: '',
          style: { width: '14px', height: '14px' },
        };
    }
  };

  // Detect if device is mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Portal rendering logic...
  const FloatingTooltipPortal =
    floatingTooltip &&
    ReactDOM.createPortal(
      <div
        style={{
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 50,
          // Mobile: Below the button, aligned to right edge
          // Desktop: To the right of the button
          top: isMobile
            ? floatingTooltip.rect.bottom + 8
            : floatingTooltip.rect.top,
          left: isMobile ? 'auto' : floatingTooltip.rect.right + 10,
          right: isMobile ? 16 : 'auto',
          maxWidth: isMobile ? '280px' : '320px',
        }}
        className={`p-2 text-xs border-2 rounded-md shadow-lg animate-tooltip-fade-in 
            ${
              floatingTooltip.variant === 'warning'
                ? 'bg-brand-action-text text-brand-dark-text border-brand-action-text font-bold' // Yellow style for reset
                : 'bg-gray-900 text-neutral-300 border-gray-400' // Default style
            }`}
      >
        {floatingTooltip.content}
      </div>,
      document.body
    );

  const renderFloatingDropdownPortal = () => {
    if (!floatingDropdown) return null;
    let options: {
      label: string;
      value: string;
      prompt?: string;
      description?: string;
      visuals?: {
        label: string;
        description: string;
        style: React.CSSProperties;
      };
    }[] = [];
    const allMockupCategories = [
      ...mockupCategories,
      ...fotoProductoSceneCategories,
    ];
    const categoryData = allMockupCategories.find(
      (c) => c.category === floatingDropdown.id
    );

    if (categoryData)
      options = categoryData.mockups.map((m) => ({ ...m, value: m.prompt }));
    else if (floatingDropdown.id === 'cameraAngle')
      options = cameraAngleOptions;
    else if (floatingDropdown.id === 'lightingTechnique')
      options = lightingTechniqueOptions;
    else if (floatingDropdown.id === 'aspectRatio') {
      options = aspectRatioOptions.map((r) => {
        const visuals = getRatioVisuals(r);
        return {
          label: r,
          value: r,
          description: visuals.description,
          visuals,
        };
      });
    } else if (floatingDropdown.id === 'fusionStyle')
      options = Object.entries(fusionStyleDescriptions).map(([name, desc]) => ({
        label: name,
        value: name,
        description: desc,
      }));
    else return null;

    const dropdownStyle: React.CSSProperties = {
      position: 'fixed',
      left: floatingDropdown.rect.left,
      zIndex: 50,
    };
    if (floatingDropdown.direction === 'down') {
      dropdownStyle.top = floatingDropdown.rect.bottom + 8;
      dropdownStyle.width = floatingDropdown.rect.width;
    } else {
      dropdownStyle.bottom = window.innerHeight - floatingDropdown.rect.top;
      dropdownStyle.transform = 'translateY(-8px)';
      dropdownStyle.minWidth = floatingDropdown.rect.width * 1.3;
    }
    const isAspectRatioDropdown = floatingDropdown.id === 'aspectRatio';

    return ReactDOM.createPortal(
      <div
        ref={floatingDropdownRef}
        style={dropdownStyle}
        className="bg-brand-dark rounded-md shadow-lg border border-brand-text-secondary/50 animate-tooltip-fade-in max-h-[250px] overflow-y-auto custom-scrollbar"
        onMouseLeave={() => setFloatingDropdown(null)}
      >
        {options.map((option) => {
          const hoverClasses = isAspectRatioDropdown
            ? 'hover:bg-brand-action-text hover:text-brand-dark-text'
            : 'hover:bg-gray-300 hover:text-black';
          return (
            <div
              key={option.label}
              onClick={() => {
                if (floatingDropdown.id === 'aspectRatio')
                  setAspectRatio(option.value);
                else if (floatingDropdown.id === 'fusionStyle')
                  setFusionStyle(option.value);
                else setPromptToInject(option.prompt || option.value);
                setFloatingDropdown(null);
                setFloatingTooltip(null);
              }}
              onMouseEnter={(e) => {
                if (isAspectRatioDropdown) return;
                const tooltipContent =
                  option.description || option.prompt || option.value;
                setFloatingTooltip({
                  content: tooltipContent,
                  rect: e.currentTarget.getBoundingClientRect(),
                });
              }}
              onMouseLeave={() => setFloatingTooltip(null)}
              className={`p-2 text-sm text-white cursor-pointer transition-colors duration-200 ${hoverClasses}`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {isAspectRatioDropdown && option.visuals && (
                    <div
                      style={option.visuals.style}
                      className="border border-white/60 bg-white/10 rounded-sm box-border"
                    ></div>
                  )}
                  <span>{option.label}</span>
                </div>
                {isAspectRatioDropdown && (
                  <span className="text-xs opacity-60 ml-2">
                    {option.description}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>,
      document.body
    );
  };

  const activeClass =
    'bg-brand-accent text-brand-dark-text font-semibold shadow-md';
  const currentMode = getCurrentMode();

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-brand-dark flex justify-between items-center flex-shrink-0 bg-brand-panel z-10">
        <div>
          <h2 className="text-xl font-bold text-white">
            {config.title}
            {module === 'Fusion' &&
              state.fusionMode === 'refinement' &&
              ' - Modo Refinamiento'}
          </h2>
          <p className="text-xs md:text-sm text-brand-text-secondary mt-1">
            {module === 'Fusion' && state.fusionMode === 'refinement'
              ? 'Edita la imagen con el asistente.'
              : config.description}
          </p>
        </div>
        <button
          onClick={handleResetClick}
          onMouseEnter={(e) =>
            setFloatingTooltip({
              content:
                '¿Estás seguro de reiniciar? Se perderá el progreso actual.',
              rect: e.currentTarget.getBoundingClientRect(),
              variant: 'warning', // Explicitly request the yellow tooltip
            })
          }
          onMouseLeave={() => setFloatingTooltip(null)}
          className="ml-4 bg-brand-dark text-brand-text-secondary text-sm font-medium py-2 px-3 rounded-lg transition-all flex items-center space-x-2 border border-brand-text-secondary/20 hover:border-transparent hover:bg-brand-primary-action hover:text-white hover:animate-shake-gentle"
        >
          <IconReset />
          <span className="hidden md:inline">Reiniciar</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Inputs Panel */}
        <div
          ref={scrollablePanelRef}
          className={`
            w-full md:w-1/2 p-4 flex flex-col gap-5 overflow-y-auto custom-scrollbar border-b md:border-b-0 md:border-r border-brand-dark
            ${mobileTab !== 'config' ? 'hidden md:flex' : 'flex'}
        `}
        >
          <h3 className="font-semibold text-lg text-brand-accent/90 flex items-center">
            <span className="mr-2">1.</span> Configuración
          </h3>

          {(module === 'Imagen' ||
            module === 'Branding' ||
            module === 'FotoProducto') && (
            <div className="bg-brand-dark rounded-xl p-1.5 flex shadow-inner">
              <button
                onClick={() => handleModeChange('creative')}
                onMouseEnter={(e) => {
                  if (isMobile) {
                    setFloatingTooltip({
                      content: 'Brainstorming y generación libre de conceptos.',
                      rect: e.currentTarget.getBoundingClientRect(),
                    });
                  }
                }}
                onMouseLeave={() => setFloatingTooltip(null)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  currentMode === 'creative'
                    ? activeClass
                    : 'text-brand-text-secondary hover:text-white hover:bg-brand-panel'
                }`}
              >
                Modo Creativo
              </button>
              <button
                onClick={() => handleModeChange('assistant')}
                onMouseEnter={(e) => {
                  if (isMobile) {
                    setFloatingTooltip({
                      content:
                        'Guía paso a paso para definir objetivo y público.',
                      rect: e.currentTarget.getBoundingClientRect(),
                    });
                  }
                }}
                onMouseLeave={() => setFloatingTooltip(null)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  currentMode === 'assistant'
                    ? activeClass
                    : 'text-brand-text-secondary hover:text-white hover:bg-brand-panel'
                }`}
              >
                Asistente de Estrategia
              </button>
            </div>
          )}

          {module === 'FotoProducto' && currentMode === 'creative' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">
                  Ángulo
                </label>
                <button
                  ref={(el) => {
                    dropdownTriggerRefs.current['cameraAngle'] = el;
                  }}
                  type="button"
                  onClick={(e) =>
                    handleDropdownToggle(e, 'cameraAngle', 'down')
                  }
                  className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer text-sm shadow-sm"
                >
                  <span>Seleccionar</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${
                      floatingDropdown?.id === 'cameraAngle'
                        ? 'transform rotate-180'
                        : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">
                  Iluminación
                </label>
                <button
                  ref={(el) => {
                    dropdownTriggerRefs.current['lightingTechnique'] = el;
                  }}
                  type="button"
                  onClick={(e) =>
                    handleDropdownToggle(e, 'lightingTechnique', 'down')
                  }
                  className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer text-sm shadow-sm"
                >
                  <span>Seleccionar</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${
                      floatingDropdown?.id === 'lightingTechnique'
                        ? 'transform rotate-180'
                        : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </button>
              </div>
            </div>
          )}

          {module === 'Fusion' && state.fusionMode === 'refinement' ? (
            <div className="flex flex-col items-center">
              <ImageUploader
                key="refinementImage"
                label="Imagen a Refinar"
                onUpload={(base64) => {
                  if (base64 === null) onReset();
                  else
                    onStateChange({ refinementImage: base64, chatHistory: [] });
                }}
                initialImage={state.refinementImage}
              />
            </div>
          ) : (
            <>
              <div
                className={`grid gap-4 ${
                  config.imageSlots.length > 1 || state.images.sceneToEdit
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {config.imageSlots.map((slot) => (
                  <ImageUploader
                    key={slot.key}
                    label={slot.label}
                    onUpload={(base64) => handleImageUpload(slot.key, base64)}
                    initialImage={state.images[slot.key]}
                  />
                ))}
                {module === 'Branding' && state.images.sceneToEdit && (
                  <ImageUploader
                    key="sceneToEdit"
                    label="Scene to Edit"
                    onUpload={(base64) =>
                      handleImageUpload('sceneToEdit', base64)
                    }
                    initialImage={state.images.sceneToEdit}
                  />
                )}
              </div>

              <div>
                {module === 'Branding' && currentMode === 'creative' && (
                  <div>
                    <h4 className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-3">
                      Estilos de Mockup
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {mockupCategories.map((category) => (
                        <div
                          key={category.category}
                          className="flex flex-col justify-end h-full"
                        >
                          <button
                            ref={(el) => {
                              dropdownTriggerRefs.current[category.category] =
                                el;
                            }}
                            type="button"
                            onClick={(e) =>
                              handleDropdownToggle(e, category.category, 'up')
                            }
                            onMouseEnter={(e) =>
                              setFloatingTooltip({
                                content: category.category,
                                rect: e.currentTarget.getBoundingClientRect(),
                              })
                            }
                            onMouseLeave={() => setFloatingTooltip(null)}
                            className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer text-sm shadow-sm group"
                          >
                            <span className="truncate pr-2">
                              {category.category}
                            </span>
                            <svg
                              className={`w-4 h-4 text-brand-text-secondary group-hover:text-white transition-transform duration-200 ${
                                floatingDropdown?.id === category.category
                                  ? 'transform rotate-180'
                                  : ''
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {module === 'FotoProducto' && currentMode === 'creative' && (
                  <div>
                    <h4 className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-3">
                      Estilos de Escena
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {fotoProductoSceneCategories.map((category) => (
                        <div
                          key={category.category}
                          className="flex flex-col justify-end h-full"
                        >
                          <button
                            ref={(el) => {
                              dropdownTriggerRefs.current[category.category] =
                                el;
                            }}
                            type="button"
                            onClick={(e) =>
                              handleDropdownToggle(e, category.category, 'up')
                            }
                            onMouseEnter={(e) =>
                              setFloatingTooltip({
                                content: category.category,
                                rect: e.currentTarget.getBoundingClientRect(),
                              })
                            }
                            onMouseLeave={() => setFloatingTooltip(null)}
                            className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer text-sm shadow-sm group"
                          >
                            <span className="truncate pr-2">
                              {category.category}
                            </span>
                            <svg
                              className={`w-4 h-4 text-brand-text-secondary group-hover:text-white transition-transform duration-200 ${
                                floatingDropdown?.id === category.category
                                  ? 'transform rotate-180'
                                  : ''
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {config.hasAspectRatio && (
                  <div>
                    <label className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">
                      Formato
                    </label>
                    <button
                      ref={(el) => {
                        dropdownTriggerRefs.current['aspectRatio'] = el;
                      }}
                      type="button"
                      onClick={(e) =>
                        handleDropdownToggle(e, 'aspectRatio', 'down')
                      }
                      className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer shadow-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          style={getRatioVisuals(aspectRatio).style}
                          className="border border-white/60 bg-white/10 rounded-sm box-border"
                        ></div>
                        <span className="font-mono">{aspectRatio}</span>
                      </div>
                      <svg
                        className={`w-4 h-4 transition-transform duration-200 ${
                          floatingDropdown?.id === 'aspectRatio'
                            ? 'transform rotate-180'
                            : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        ></path>
                      </svg>
                    </button>
                  </div>
                )}
                {config.hasFusionStyle && (
                  <div className={config.hasAspectRatio ? '' : 'col-span-2'}>
                    <label className="block text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">
                      Estilo de Fusión
                    </label>
                    <button
                      ref={(el) => {
                        dropdownTriggerRefs.current['fusionStyle'] = el;
                      }}
                      type="button"
                      onClick={(e) =>
                        handleDropdownToggle(e, 'fusionStyle', 'up')
                      }
                      className="w-full bg-brand-panel border border-brand-text-secondary/30 text-white rounded-lg p-2.5 text-left flex justify-between items-center hover:border-brand-accent/50 transition-all cursor-pointer shadow-sm"
                    >
                      <span className="truncate">{fusionStyle}</span>
                      <svg
                        className={`w-4 h-4 transition-transform duration-200 ${
                          floatingDropdown?.id === 'fusionStyle'
                            ? 'transform rotate-180'
                            : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        ></path>
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Chat Panel */}
        <div
          className={`
            w-full md:w-1/2 p-4 flex flex-col bg-brand-dark/50
            ${mobileTab !== 'chat' ? 'hidden md:flex' : 'flex'}
        `}
        >
          <h3 className="font-semibold text-lg mb-3 text-brand-accent/90 flex items-center">
            <span className="mr-2">2.</span> Asistente IA
          </h3>
          <div className="flex-1 overflow-hidden border border-brand-text-secondary/10 rounded-xl shadow-inner bg-brand-dark relative">
            <ChatAssistant
              systemInstruction={getSystemInstruction()}
              messages={state.chatHistory}
              onMessagesChange={setChatHistory}
              onFinalPromptUpdate={setFinalPrompt}
              onTriggerGeneration={handleGenerateClick}
              imagesForContext={imagesForContext}
              module={module}
              mode={currentMode}
              promptToInject={promptToInject}
              onInjectionConsumed={() => setPromptToInject('')}
              fusionStyle={fusionStyle}
              images={state.images}
              onStateChange={onStateChange}
              refinementAsset={state.refinementAsset}
              proactiveQuestionAskedForRefinementAsset={
                state.proactiveQuestionAskedForRefinementAsset
              }
            />
          </div>
        </div>
      </div>

      {/* Generate Bar */}
      <div className="p-4 border-t border-brand-dark mt-auto flex-shrink-0 bg-brand-panel z-20 shadow-[0_-5px_15px_rgba(0,0,0,0.3)]">
        <button
          onClick={handleGenerateClick}
          disabled={!isReadyToGenerate && !isGenerating}
          className={`w-full font-bold py-3.5 px-4 rounded-xl transition-all duration-300 flex items-center justify-center relative overflow-hidden
                ${
                  isGenerating
                    ? 'bg-brand-panel border border-brand-text-secondary/30 text-brand-text-secondary cursor-wait'
                    : isReadyToGenerate
                    ? 'bg-gradient-to-r from-brand-primary-action to-brand-primary-action/80 hover:to-brand-primary-action hover:scale-[1.01] hover:shadow-lg hover:shadow-brand-primary-action/30 text-white animate-pulse-subtle ring-2 ring-brand-action-text/50 ring-offset-2 ring-offset-brand-panel'
                    : 'bg-brand-panel border border-brand-text-secondary/20 text-brand-text-secondary/50 cursor-not-allowed'
                }
            `}
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-accent"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="text-brand-text-secondary">
                Generando Obra Maestra...
              </span>
            </>
          ) : isReadyToGenerate ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2 animate-bounce"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <span>¡Todo listo! Generar Imagen</span>
            </>
          ) : (
            <span>Completa la estrategia con la IA para Generar</span>
          )}
        </button>
      </div>
      {FloatingTooltipPortal}
      {renderFloatingDropdownPortal()}
      <style>{`
        @keyframes pulse-subtle {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.9; }
        }
        .animate-pulse-subtle {
            animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes shake-gentle {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px) rotate(-1deg); }
            75% { transform: translateX(2px) rotate(1deg); }
        }
        .animate-shake-gentle {
            animation: shake-gentle 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Workspace;
