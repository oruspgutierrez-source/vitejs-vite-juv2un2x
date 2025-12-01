import { GoogleGenerativeAI } from '@google/generative-ai';
import { ChatMessage } from '../types';

// ===========================================
// ⚠️ CONFIGURACIÓN DE ENDPOINTS
// ===========================================

// 1. CEREBRO RÁPIDO (Chat y Lógica): Gemini 2.5 Flash
const TEXT_MODEL_NAME = 'gemini-2.5-flash';

// 2. ENDPOINT DEL PROXY: Se sustituirá por la URL de Cloud Run (ej: https://api-imagenes-xxxxx.a.run.app)
const PROXY_API_URL = 'http://localhost:8080/api/images/generate'; // Usaremos localhost para pruebas iniciales

// 3. Clave API: Solo se usa para el chat (Gemini 2.5 Flash), no para el Proxy.
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error('⛔ FATAL: Falta la VITE_GEMINI_API_KEY en el archivo .env');
}

const genAI = new GoogleGenerativeAI(API_KEY);

// ===========================================
// 🛠️ UTILERÍAS
// ===========================================

// Conversor de archivo a formato compatible con Gemini (solo necesario para Chat/Visión)
const fileToGenerativePart = (base64: string) => {
  const mimeType = base64.substring(5, base64.indexOf(';'));
  const data = base64.split(',')[1];
  return {
    inlineData: {
      data,
      mimeType,
    },
  };
};

// Función de limpieza de historial (Mantenida para compatibilidad UX)
function prepareHistoryForApi(history: ChatMessage[]) {
  const rawHistory = history.slice(0, -1);
  const firstUserIndex = rawHistory.findIndex((msg) => msg.role === 'user');

  if (firstUserIndex === -1) return [];

  return rawHistory.slice(firstUserIndex).map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));
}

// ===========================================
// 💬 SERVICIOS DE CHAT (Llamada Directa a Gemini Flash)
// ===========================================

export async function generateChatResponse(
  history: ChatMessage[],
  systemInstruction: string
): Promise<string> {
  if (history.length === 0) return 'Hola, ¿cómo puedo ayudarte hoy?';

  try {
    const model = genAI.getGenerativeModel({
      model: TEXT_MODEL_NAME,
      systemInstruction: systemInstruction,
    });

    const apiHistory = prepareHistoryForApi(history);

    const chat = model.startChat({
      history: apiHistory,
    });

    const lastMessage = history[history.length - 1];
    const result = await chat.sendMessage(lastMessage.text);

    return result.response.text();
  } catch (error) {
    console.error('Error en Chat:', error);
    throw error;
  }
}

export async function generateMultimodalChatResponse(
  history: ChatMessage[],
  systemInstruction: string,
  imagesBase64: string[]
): Promise<string> {
  if (!imagesBase64 || imagesBase64.length === 0) {
    return generateChatResponse(history, systemInstruction);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: TEXT_MODEL_NAME,
      systemInstruction: systemInstruction,
    });

    const previousHistoryForApi = prepareHistoryForApi(history);

    const chat = model.startChat({ history: previousHistoryForApi });

    const imageParts = imagesBase64.map(fileToGenerativePart);
    const lastMessage = history[history.length - 1];

    const result = await chat.sendMessage([lastMessage.text, ...imageParts]);
    return result.response.text();
  } catch (error) {
    console.error('Error en Chat Multimodal:', error);
    throw error;
  }
}

// ===========================================
// 🖼️ SERVICIOS DE IMAGEN (Llamada al Proxy de Backend)
// ===========================================

// Función genérica para realizar llamadas al Proxy
async function callImageProxy(payload: any): Promise<string[]> {
  const response = await fetch(PROXY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      `Error en el Proxy (${response.status}): ${
        errorData.error || 'Fallo desconocido.'
      }`
    );
  }

  const data = await response.json();
  if (data.images && Array.isArray(data.images)) {
    return data.images;
  }
  throw new Error('El Proxy no devolvió un array de imágenes.');
}

// --- 1. Generación de Imagen (T2I)
export async function generateImageWithImagen(
  prompt: string,
  aspectRatio: string
): Promise<string[]> {
  const payload = {
    prompt: prompt,
    aspectRatio: aspectRatio,
    numberOfImages: 1,
    mode: 't2i', // Indica al proxy que use el modelo T2I (Imagen 3.0)
  };
  return callImageProxy(payload);
}

// --- 2. Edición de Imagen (I2I - Usa Gemini Image)
export async function editImage(
  prompt: string,
  imageBase64: string
): Promise<string> {
  const payload = {
    prompt: prompt,
    imageBase64: imageBase64,
    mode: 'edit', // Indica al proxy que use el modelo I2I (Gemini Image)
  };
  const generated = await callImageProxy(payload);
  return generated[0];
}

// --- 3. Fusión (Wrapper para T2I o I2I)
export async function fuseImages(
  fullPrompt: string,
  images: Record<string, string> // Mantenemos la firma original, aunque solo usamos el prompt en el proxy
): Promise<string> {
  // La fusión en este diseño utiliza T2I avanzado en el proxy
  const payload = {
    prompt: fullPrompt,
    aspectRatio: '1:1', // Asumimos 1:1 para fusión por defecto o se toma del Workspace
    numberOfImages: 1,
    mode: 'fusion',
  };
  const generated = await callImageProxy(payload);
  return generated[0];
}

// --- 4. Mockup/Edición (Wrappers que usan editImage)
export async function editSceneWithAsset(
  prompt: string,
  sceneBase64: string,
  assetBase64: string
): Promise<string> {
  // El proxy utiliza la escena como base y el prompt como modificación
  return editImage(prompt, sceneBase64);
}

export async function refineImageWithAsset(
  prompt: string,
  baseImageBase64: string,
  assetBase64: string
): Promise<string> {
  // Edición de una imagen ya generada o subida
  return editImage(prompt, baseImageBase64);
}

// ===========================================
// 💡 FUNCIONES DE UTILERÍA (Llamada Directa)
// ===========================================

export async function describeImage(imageBase64: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: TEXT_MODEL_NAME });
  const imagePart = fileToGenerativePart(imageBase64);
  const result = await model.generateContent([
    'Describe this image in detail within one paragraph.',
    imagePart,
  ]);
  return result.response.text().trim();
}

export async function generateDetailedDescription(
  base64: string,
  mimeType: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: TEXT_MODEL_NAME });
  const imagePart = { inlineData: { data: base64, mimeType } };
  const result = await model.generateContent([
    'Describe la imagen detalladamente en español.',
    imagePart,
  ]);
  return result.response.text().trim();
}

export async function suggestIdeas(
  imageBase64: string,
  moduleType: 'Branding' | 'FotoProducto'
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: TEXT_MODEL_NAME });
  const imagePart = fileToGenerativePart(imageBase64);
  const itemType = moduleType === 'Branding' ? 'logo' : 'producto';
  const result = await model.generateContent([
    `Analiza este ${itemType} y sugiere 3 ideas creativas para fotos en español. Lista numerada.`,
    imagePart,
  ]);
  return result.response.text().trim();
}
