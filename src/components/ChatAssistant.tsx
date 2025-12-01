import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ModuleType, ModuleState } from '../types';
import * as geminiService from '../services/geminiService';
import { parseErrorMessage, formatMessageText } from '../utils/helpers';
import { fusionRecipes } from '../constants/appConfig';

interface ChatAssistantProps {
  systemInstruction: string;
  messages: ChatMessage[];
  onMessagesChange: (messages: ChatMessage[]) => void;
  onFinalPromptUpdate: (prompt: string) => void;
  onTriggerGeneration: () => void;
  imagesForContext?: string[] | null;
  module?: ModuleType;
  mode?: 'creative' | 'assistant' | 'fusion' | 'refinement';
  promptToInject?: string;
  onInjectionConsumed?: () => void;
  fusionStyle?: string;
  images?: Record<string, string | null>;
  onStateChange: (newState: Partial<ModuleState>) => void;
  refinementAsset?: string | null;
  proactiveQuestionAskedForRefinementAsset?: boolean;
}

// --- LOGICA DE TEXTOS ESTÁTICOS (TU DISEÑO UX) ---
const getWelcomeMessage = (
  module?: ModuleType,
  mode?: 'creative' | 'assistant' | 'fusion' | 'refinement',
  hasImages: boolean = false
): string => {
  if (module === 'Imagen') {
    if (mode === 'assistant')
      return '¡Hola! Soy tu **Estratega Visual**. Para crear una imagen efectiva, primero definamos la estrategia. **¿Cuál es el objetivo principal de esta imagen y a qué público nos dirigimos?**';
    if (mode === 'creative')
      return '¡Hola! Soy tu **Motor Creativo**. Describe el concepto visual que quieres desarrollar y te ofreceré variaciones estilísticas para refinarlo.';
  }
  if (module === 'Branding') {
    if (mode === 'assistant')
      return hasImages
        ? 'Hola, soy el **Arquitecto de Marcas**. Para comenzar a definir tu estrategia, cuéntame: **¿Para quién es esta marca?**'
        : 'Hola, soy el **Arquitecto de Marcas**. Para comenzar a definir la estrategia visual, por favor **carga el logo o activo de marca**.';
    if (mode === 'creative')
      return hasImages
        ? 'Activo cargado. Selecciona un **Estilo de Mockup** del panel lateral o describe una **composición específica** para integrar tu marca.'
        : '¡Hola! Soy tu **Director Creativo**. Para comenzar, por favor **carga tu logo o imagen de referencia**.\n\nUna vez cargado, podremos:\n* Aplicarlo a **Estilos de Mockup** profesionales.\n* Crear composiciones visuales a medida describiendo tu visión.';
  }
  if (module === 'FotoProducto') {
    if (mode === 'assistant')
      return hasImages
        ? "Hola, soy tu **Director Creativo de IA**. Para empezar, necesito un 'briefing' creativo. **¿Qué producto vamos a fotografiar?**"
        : 'Hola, soy tu **Director Creativo de IA**. Para empezar el briefing, necesito visualizar el producto. Por favor, **sube la fotografía del producto**.';
    if (mode === 'creative')
      return hasImages
        ? 'Imagen lista. Utiliza los controles de **Iluminación** y **Cámara**, o describe el **escenario publicitario** que deseas crear.'
        : '¡Bienvenido! Soy tu fotógrafo profesional. Para iniciar el flujo de trabajo, **sube la fotografía de tu producto**.\n\nA continuación podrás:\n* Definir la **Iluminación** y el **Ángulo de Cámara**.\n* Seleccionar un **Estilo de Escena** predefinido.\n* Describir un entorno comercial personalizado.';
  }
  if (module === 'Fusion') {
    if (mode === 'refinement')
      return '¡Perfecto! Ahora estamos en **modo de refinamiento**. ¿Qué ajustes te gustaría hacerle a esta imagen?';
    return 'Bienvenido al **Estudio Fusión**. Por favor, carga las cuatro imágenes (Escenario, Modelo, Ropa, Accesorio) y selecciona un estilo para comenzar.';
  }
  return 'Hola, ¿cómo puedo ayudarte a crear un prompt increíble?';
};

const IconClip = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
    />
  </svg>
);
const IconLightbulb = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  systemInstruction,
  messages,
  onMessagesChange,
  onFinalPromptUpdate,
  onTriggerGeneration,
  imagesForContext,
  module,
  mode,
  promptToInject,
  onInjectionConsumed,
  fusionStyle,
  images,
  onStateChange,
  refinementAsset,
  proactiveQuestionAskedForRefinementAsset,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [proactiveQuestionAsked, setProactiveQuestionAsked] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // RESET PROACTIVE STATE ON MODULE CHANGE
  useEffect(() => {
    setProactiveQuestionAsked(false);
  }, [module, mode]);

  // --- INYECCIÓN DE TEXTO (BOTONES/DROPDOWNS) ---
  useEffect(() => {
    if (promptToInject && onInjectionConsumed) {
      setInput((currentInput) =>
        currentInput
          ? `${currentInput} ${promptToInject}`.trim()
          : promptToInject
      );
      onInjectionConsumed();
      if (inputRef.current) inputRef.current.focus();
    }
  }, [promptToInject, onInjectionConsumed]);

  // --- AUTO SCROLL ---
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop =
            chatContainerRef.current.scrollHeight;
        }
      }, 50);
    }
  }, [messages, isLoading, module, mode]);

  // --- LOGICA DE EXTRACCIÓN DE PROMPT ---
  const extractFinalPrompt = (chatHistory: ChatMessage[]) => {
    for (let i = chatHistory.length - 1; i >= 0; i--) {
      const message = chatHistory[i];
      if (
        message.role === 'model' &&
        (message.text.includes('¿Procedemos con la generación') ||
          message.text.includes('Procedemos con la generación') ||
          message.text.includes('generación de la imagen?'))
      ) {
        if (message.text.includes('```')) {
          const promptMatch = message.text.match(
            /```(?:[\w\s]*\n)?([\s\S]*?)```/
          );
          if (promptMatch && promptMatch[1]) {
            onFinalPromptUpdate(promptMatch[1].trim());
            return;
          }
        }
        // Fallback simple
        let potentialPrompt = message.text.split('¿Procedemos')[0].trim();
        potentialPrompt = potentialPrompt.replace(/```/g, '').trim();
        if (potentialPrompt) {
          onFinalPromptUpdate(potentialPrompt);
          return;
        }
      }
    }
    // Fallback: Último mensaje de usuario
    const lastUserMessage = [...chatHistory]
      .reverse()
      .find((m) => m.role === 'user');
    if (lastUserMessage) {
      onFinalPromptUpdate(lastUserMessage.text);
    }
  };

  // --- HANDLERS ---
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onStateChange({
          refinementAsset: reader.result as string,
          proactiveQuestionAskedForRefinementAsset: false,
        });
      };
      reader.readAsDataURL(file);
    }
    if (e.target) e.target.value = '';
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const newUserMessage: ChatMessage = { role: 'user', text: text };
    const newMessages = [...messages, newUserMessage];

    // Check confirmation logic (Client side)
    const lastModelMessage =
      messages.length > 0 ? messages[messages.length - 1] : null;
    const isConfirmationPending =
      lastModelMessage?.role === 'model' &&
      (lastModelMessage.text.includes('¿Procedemos con la generación') ||
        lastModelMessage.text.includes('Procedemos con la generación'));
    const affirmativeResponses = [
      'sí',
      'si',
      'procede',
      'ok',
      'dale',
      'genera',
      'adelante',
    ];
    const isAffirmative = affirmativeResponses.some((term) =>
      text.trim().toLowerCase().startsWith(term)
    );

    if (isConfirmationPending && isAffirmative) {
      onMessagesChange(newMessages);
      if (module !== 'Fusion') extractFinalPrompt(messages);
      onTriggerGeneration();
      return;
    }

    onMessagesChange(newMessages);
    setIsLoading(true);

    try {
      let responseText: string;
      // AQUÍ ESTÁ LA MAGIA: Enviamos el historial tal cual.
      // Como el mensaje de bienvenida ya NO está en 'messages',
      // el historial empieza limpiamente con el usuario.
      if (imagesForContext && imagesForContext.length > 0) {
        responseText = await geminiService.generateMultimodalChatResponse(
          newMessages,
          systemInstruction,
          imagesForContext
        );
      } else {
        responseText = await geminiService.generateChatResponse(
          newMessages,
          systemInstruction
        );
      }

      const newModelMessage: ChatMessage = {
        role: 'model',
        text: responseText,
      };
      const updatedMessages = [...newMessages, newModelMessage];
      onMessagesChange(updatedMessages);
      extractFinalPrompt(updatedMessages);
    } catch (error) {
      console.error('Chat error:', error);
      const friendlyErrorMessage = parseErrorMessage(error);
      const errorMessage: ChatMessage = {
        role: 'model',
        text: friendlyErrorMessage,
      };
      onMessagesChange([...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentInput = input;
    if (!currentInput.trim() || isLoading) return;
    setInput('');
    await sendMessage(currentInput);
  };

  const handleSuggestIdeas = async () => {
    if (
      !imagesForContext ||
      imagesForContext.length === 0 ||
      isLoading ||
      isSuggesting ||
      !module
    )
      return;
    setIsSuggesting(true);
    // Simulamos mensaje de usuario para UX
    const suggestionMessage: ChatMessage = {
      role: 'model',
      text: 'Analizando opciones creativas...',
    };
    onMessagesChange([...messages, suggestionMessage]);

    try {
      const ideas = await geminiService.suggestIdeas(
        imagesForContext[0],
        module as 'Branding' | 'FotoProducto'
      );
      const ideasMessage: ChatMessage = {
        role: 'model',
        text: `¡Aquí tienes algunas propuestas!\n\n${ideas}`,
      };
      // Reemplazamos el mensaje de "Analizando..." con el resultado
      onMessagesChange([...messages, ideasMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: 'model',
        text: parseErrorMessage(error),
      };
      onMessagesChange([...messages, errorMessage]);
    } finally {
      setIsSuggesting(false);
    }
  };

  const parseTextForButtons = (text: string) => {
    const regex = /\[([^\]]+)\]/g;
    const parts: any[] = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex)
        parts.push(formatMessageText(text.substring(lastIndex, match.index)));
      parts.push({ isButton: true, text: match[1] });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length)
      parts.push(formatMessageText(text.substring(lastIndex)));
    return parts;
  };

  const hasImageContext = !!(imagesForContext && imagesForContext.length > 0);
  const welcomeText = getWelcomeMessage(module, mode, hasImageContext);

  return (
    <div className="flex flex-col h-full bg-brand-dark rounded-lg overflow-hidden">
      <div
        ref={chatContainerRef}
        className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar"
      >
        {/* --- TU SOLUCIÓN MAESTRA: LA BURBUJA ESTÁTICA --- */}
        {messages.length === 0 && (
          <div className="flex justify-start animate-fade-in">
            <div className="max-w-[85%] md:max-w-[80%] lg:max-w-[75%] px-4 py-3 rounded-2xl shadow-sm bg-brand-panel text-white rounded-tl-none border border-brand-text-secondary/10">
              <p className="whitespace-pre-wrap text-sm md:text-base">
                {welcomeText}
              </p>
            </div>
          </div>
        )}
        {/* ------------------------------------------------ */}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            } animate-fade-in`}
          >
            <div
              className={`max-w-[85%] md:max-w-[80%] lg:max-w-[75%] px-4 py-3 rounded-2xl shadow-sm ${
                msg.role === 'user'
                  ? 'bg-brand-user-bubble text-white rounded-tr-none'
                  : 'bg-brand-panel text-white rounded-tl-none border border-brand-text-secondary/10'
              }`}
            >
              {msg.role === 'model' ? (
                <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                  {parseTextForButtons(msg.text).map((part, i) => {
                    if (Array.isArray(part))
                      return <React.Fragment key={i}>{part}</React.Fragment>;
                    if (part.isButton) {
                      return (
                        <button
                          key={i}
                          onClick={() => sendMessage(part.text)}
                          disabled={isLoading}
                          className="block w-full text-left bg-brand-primary-action text-white font-medium py-2 px-4 rounded-lg my-2 hover:brightness-110 transition-all text-sm disabled:opacity-60 shadow-sm"
                        >
                          {part.text}
                        </button>
                      );
                    }
                    return null;
                  })}
                </div>
              ) : (
                <p className="whitespace-pre-wrap text-sm md:text-base">
                  {msg.text}
                </p>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-fade-in">
            <div className="px-4 py-3 rounded-2xl bg-brand-panel text-white rounded-tl-none border border-brand-text-secondary/10">
              <div className="flex items-center space-x-1.5 h-6">
                <div className="w-2 h-2 bg-brand-text-secondary/70 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-brand-text-secondary/70 rounded-full animate-bounce delay-150"></div>
                <div className="w-2 h-2 bg-brand-text-secondary/70 rounded-full animate-bounce delay-300"></div>
              </div>
            </div>
          </div>
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-brand-panel bg-brand-dark z-10"
      >
        {(module === 'Branding' || module === 'FotoProducto') &&
          mode !== 'assistant' && (
            <div className="mb-2">
              <button
                type="button"
                onClick={handleSuggestIdeas}
                disabled={
                  isLoading ||
                  isSuggesting ||
                  !imagesForContext ||
                  imagesForContext.length === 0
                }
                className="w-full bg-brand-panel text-brand-text-secondary font-semibold py-2 px-4 rounded-lg hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center text-sm border border-transparent hover:border-brand-text-secondary/30"
              >
                {isSuggesting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-4 w-4"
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
                    Analizando...
                  </>
                ) : (
                  <>
                    <IconLightbulb />
                    <span className="ml-2">Sugerir Conceptos</span>
                  </>
                )}
              </button>
            </div>
          )}
        <div className="flex items-center bg-brand-panel rounded-xl border border-brand-text-secondary/20 focus-within:border-brand-accent/50 transition-colors">
          {module === 'Fusion' && mode === 'refinement' && (
            <>
              <button
                type="button"
                onClick={handleUploadClick}
                className="p-3 text-brand-text-secondary hover:text-white transition-colors"
                title="Añadir elemento para editar"
              >
                <IconClip />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept="image/*"
              />
            </>
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              module === 'Fusion' && proactiveQuestionAsked
                ? 'Describe la escena o pide una propuesta libre...'
                : 'Escribe instrucciones...'
            }
            className="w-full bg-transparent p-3.5 text-white placeholder:text-brand-text-secondary/70 focus:outline-none text-sm md:text-base"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 mr-1 text-brand-text-secondary hover:text-brand-accent disabled:text-brand-text-secondary/30 disabled:cursor-not-allowed transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};
