/**
 * Servidor Proxy Liviano para la API de Imagen.
 * Desplegado en Cloud Run para resolver el error CORS y proteger la API Key.
 * * Requisitos de Entorno:
 * - GEMINI_API_KEY (Tu clave secreta de Google AI)
 * - ALLOWED_ORIGIN (URL de tu frontend VITE, ej: https://tu-app-domain.webcontainer.io)
 */
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const rateLimit = require('express-rate-limit');
require('dotenv').config(); // Para cargar variables .env localmente

const app = express();
const PORT = process.env.PORT || 8080;

// ==========================================
// ⚠️ CONFIGURACIÓN DE SEGURIDAD Y CÓDIGO CRÍTICO
// ==========================================

const API_KEY = process.env.GEMINI_API_KEY;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*'; // Usar '*' solo en desarrollo

// Modelos Funcionales confirmados:
const IMAGE_GEN_MODEL = 'imagen-3.0-generate-001';
const IMAGE_EDIT_MODEL = 'gemini-2.5-flash-image';
const genAI = new GoogleGenerativeAI(API_KEY);

if (!API_KEY) {
  console.error('⛔ FATAL: La clave GEMINI_API_KEY no está configurada.');
  // No salimos en el proxy de Cloud Run, pero registramos el error
}

// 1. Configuración de CORS: Permite solo el origen del frontend
const corsOptions = {
  origin: (origin, callback) => {
    // Permitir el origen si está en la lista blanca (ALLOWED_ORIGIN) o si es una llamada sin origen (como Postman o Cloud Run/localhost)
    if (!origin || origin === ALLOWED_ORIGIN || ALLOWED_ORIGIN === '*') {
      callback(null, true);
    } else {
      console.log(`CORS Bloqueado: ${origin}`);
      callback(new Error('No permitido por CORS'), false);
    }
  },
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // Soporte para Base64 (imágenes grandes)

// 2. Rate Limiting: Limita a 100 solicitudes por IP cada 15 minutos
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 solicitudes por IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter); // Aplicar rate limiting a todas las rutas API

// ------------------------------------------
// Lógica de Wrapper (I2I/Edición y T2I)
// ------------------------------------------

// Función utilitaria para convertir Base64 de la solicitud a formato Generative Part
const fileToGenerativePart = (base64) => {
  // Asume que el Base64 incluye el prefijo (ej: 'data:image/jpeg;base64,...')
  const mimeType = base64.substring(5, base64.indexOf(';'));
  const data = base64.split(',')[1];
  return {
    inlineData: {
      data,
      mimeType,
    },
  };
};

/**
 * Función de edición de imagen (I2I) usando el modelo Gemini Image.
 * Garantiza la fidelidad del objeto de referencia.
 */
async function performImageEdit(prompt, imageBase64) {
  if (!API_KEY) throw new Error('API Key no disponible para edición.');
  const model = genAI.getGenerativeModel({ model: IMAGE_EDIT_MODEL });
  const imagePart = fileToGenerativePart(imageBase64);

  const contents = [
    imagePart,
    // Reforzamos la fidelidad del objeto con una instrucción estricta
    `EDIT TASK: Use the provided image as the absolute subject. Only modify the environment, lighting, or style based on the detailed prompt, but **PRESERVE the original product's shape, color, and texture** with high fidelity: ${prompt}`,
  ];

  const result = await model.generateContent({
    contents: contents,
    config: {
      // Solicitamos la salida como imagen
      responseMimeType: 'image/jpeg',
    },
  });

  // Extraer y devolver el Base64 de la respuesta
  const imagePartResponse =
    result.response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (imagePartResponse?.inlineData) {
    return imagePartResponse.inlineData.data;
  }
  throw new Error('El modelo de edición no retornó una imagen válida.');
}

/**
 * Función de generación de imagen (T2I) usando el modelo Imagen 3.0.
 */
async function performImageGeneration(prompt, aspectRatio, numberOfImages) {
  if (!API_KEY) throw new Error('API Key no disponible para generación.');

  // El SDK oficial de Google AI (genAI) usa el endpoint correcto para Imagen T2I.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_GEN_MODEL}:generateImages?key=${API_KEY}`;

  const payload = {
    model: IMAGE_GEN_MODEL,
    prompt: prompt,
    config: {
      numberOfImages: numberOfImages || 1,
      aspectRatio: aspectRatio || '1:1',
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Error en Imagen 3.0 (${response.status}): ${errText}`);
  }

  const data = await response.json();
  if (data.generatedImages && data.generatedImages.length > 0) {
    // Devuelve un array de strings Base64
    return data.generatedImages.map((img) => img.image.imageBytes);
  }
  throw new Error('El modelo T2I no devolvió imágenes.');
}

// ==========================================
// 🚀 RUTA PRINCIPAL DEL PROXY
// ==========================================

app.post('/api/images/generate', async (req, res) => {
  try {
    const { prompt, aspectRatio, numberOfImages, imageBase64, mode } = req.body;
    let resultImages;

    // Lógica de Edición (I2I) si hay una imagen base y el modo es de edición/fusión.
    // Los módulos FotoProducto, Branding y Fusion usan este modo para I2I.
    if (
      imageBase64 &&
      (mode === 'edit' || mode === 'refinement' || mode === 'branding')
    ) {
      console.log('Modo: I2I/Edición (gemini-2.5-flash-image)');
      const base64Result = await performImageEdit(prompt, imageBase64);
      resultImages = [base64Result];
    }
    // Lógica de Generación (T2I) para Imagen Studio o Fusión compleja (sin imagen base)
    else if (mode === 't2i' || mode === 'fusion') {
      console.log('Modo: Generación T2I (imagen-3.0-generate-001)');
      resultImages = await performImageGeneration(
        prompt,
        aspectRatio,
        numberOfImages
      );
    } else {
      throw new Error('Modo de generación no especificado o inválido.');
    }

    res.json({ success: true, images: resultImages });
  } catch (error) {
    console.error('Error en el Proxy:', error.message);
    // Devolver un error 500 para el cliente
    res
      .status(500)
      .json({ success: false, error: error.message, modelError: true });
  }
});

app.get('/health', (req, res) => {
  // Endpoint de salud para Cloud Run
  res.status(200).send('OK');
});

app.listen(PORT, () => {
  console.log(`🚀 Proxy Server corriendo en puerto ${PORT}`);
});
