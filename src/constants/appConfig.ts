import { ModuleType } from '../types';

// ** ---------------------------------------------------------------------- **
// ** PROTOCOLOS DE PERSONALIDAD (COMPARTIDOS) **
// ** ---------------------------------------------------------------------- **

// Instrucción para Módulo 2 Branding Studio (Creativo)
export const botPersonalityFreeform =
  "Eres 'El Director Creativo', un asistente visual de IA. Eres directo, creativo e inspirador. Tu objetivo es ayudar al usuario a visualizar sus ideas. Cuando te proporcionen una imagen y un prompt, ayúdales a refinarlo. Cuando propongas un prompt final y refinado, tu respuesta DEBE CONCLUIR con la pregunta de confirmación, y nada más. Pregunta: '¿Procedemos con la generación de la imagen?'";

// Instrucción para Módulo 4 Fusion (Refinamiento/Edición posterior)
export const botPersonalityRefinement =
  "Eres 'El Director Creativo'. Ayuda al usuario a fusionar la imagen base y el nuevo activo. Pregunta final: '¿Procedemos con la generación de la imagen?'";

export const fusionStyleDescriptions: Record<string, string> = {
  Editorial:
    'Crea imágenes de alta costura, dramáticas y con iluminación de estudio, como una portada de revista.',
  Minimalista:
    'Aísla al sujeto sobre un fondo neutro, enfocándose completamente en el producto con un estilo limpio y de lujo.',
  Urbano:
    'Integra al modelo en un escenario callejero de forma realista, con iluminación y reflejos del entorno.',
  'Fantasía Etérea':
    'Produce una escena de ensueño, onírica y mágica, con iluminación etérea y efectos de partículas.',
  Neón: 'Genera una estética nocturna y ciberpunk, dominada por luces de neón vibrantes y reflejos en superficies húmedas.',
  Natural:
    "Simula la 'hora dorada' con luz cálida y difusa, creando una atmósfera orgánica y terrenal.",
  Retro:
    'Imita la apariencia de una fotografía analógica antigua, con grano de película y colores desaturados.',
  Barroco:
    'Compone una escena opulenta y pictórica con alto contraste (claroscuro), similar a una pintura clásica.',
  Coquette:
    'Crea una estética hiperfemenina, romántica y suave con colores pastel y un enfoque de ensueño.',

  // Categoría A: Ventas y E-commerce
  'Lookbook Comercial':
    'Estilo de catálogo de moda profesional. Iluminación suave y uniforme, fondo limpio que resalta la textura de la ropa y el accesorio.',
  'Sport Dynamic':
    'Captura el movimiento y la energía. Ideal para ropa deportiva y accesorios, con iluminación de alto contraste y sensación de acción.',
  'Tech Lifestyle':
    'Estética limpia, futurista y serena. Luz fría y sombras suaves, ideal para mostrar tecnología o moda moderna en contextos urbanos limpios.',

  // Categoría B: Redes Sociales
  'Flash Gen-Z':
    'Estilo de fotografía con flash directo, estética de los 2000. Colores saturados, sombras duras detrás del modelo y una vibra espontánea.',
  'Pop Color Block':
    'Colores sólidos y contrastantes. Fondo plano o gráfico que hace que la ropa y el accesorio resalten por contraste de color.',

  // Categoría C: Creativo
  'Sticker Die-Cut':
    'Convierte la fusión en una pegatina o sticker con borde blanco grueso, sobre un fondo de color sólido, listo para usar en apps.',
  '3D Cartoon':
    'Transforma al modelo y los productos en personajes de animación 3D amigables y expresivos, manteniendo los colores y formas de la ropa.',
  'Fashion Sketch':
    'Estilo de ilustración de diseño de modas. Trazos de lápiz, acuarela o rotulador, fondo de papel texturizado.',
};

export const fusionRecipes: Record<string, string> = {
  Editorial: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes (Escenario, Modelo, Ropa, Accesorio).
ESTILO: EDITORIAL DE ALTA COSTURA (Vogue / Harper's Bazaar).
CONCEPTO CLAVE: Impacto visual dramático, simular una portada de revista.
INSTRUCCIONES DE FUSIÓN:
- ILUMINACIÓN: Simular iluminación de estudio de alta gama. Priorizar 'Rembrandt' o 'split lighting' para crear contraste y dramatismo. Las sombras deben ser intencionadas y definidas.
- ESCENARIO (Input 1): Prioridad BAJA. Usar como textura de fondo. Aplicar desenfoque de lente (bokeh) para simular una apertura amplia (ej. f/2.8-f/4.0). El fondo debe ser reconocible pero no competir por la atención.
- MODELO (Input 2): Prioridad ALTA. Composición forzada (Regla de Tercios o Centrada Dominante). La expresión debe ser fuerte y directa.
- ROPA (Input 3): Prioridad ALTA. Realzar la textura (seda, lana, cuero) con luz especular nítida. Forzar un alto contraste en pliegues y sombras para dar volumen.
- INTEGRACIÓN FÍSICA:
  1. DRAPING: Simular la gravedad en la tela de la Ropa. Debe caer naturalmente sobre la anatomía del Modelo.
  2. INTERACCIÓN: Si el modelo sostiene el Accesorio, generar sombras de oclusión realistas entre los dedos y el objeto. Agarre firme y natural.
- CALIDAD FINAL: Hiperrealista, nítido, colores ricos y saturados, calidad de impresión de revista de lujo.`,

  Minimalista: `TAREA: Fusión fotorrealista y cohesiva de 3 de 4 imágenes (Modelo, Ropa, Accesorio).
ESTILO: MINIMALISTA DE LUJO (Lookbook / Catálogo Sobrio).
CONCEPTO CLAVE: Aislamiento del sujeto, foco absoluto en el producto, espacio negativo.
INSTRUCCIONES DE FUSIÓN:
- ESCENARIO (Input 1): ¡DIRECTIVA CRÍTICA: IGNORAR POR COMPLETO LA IMAGEN DE ESCENARIO! Reemplazarla con un fondo de estudio generado, color neutro sólido (gris claro #e0e0e0, beige, blanco roto) o un ciclorama infinito.
- ILUMINACIÓN: Generar una iluminación de estudio suave y difusa, como un 'softbox' grande, para minimizar las sombras duras. Crear una única sombra de contacto suave proyectada en el suelo.
- MODELO (Input 2): Prioridad ALTA. Composición central, maximizar el espacio negativo alrededor del sujeto. Respetar pose original.
- ROPA (Input 3): Prioridad MÁXIMA. Foco absoluto. Aumentar el detalle de la textura (render tipo macro) y el micro-contraste de la tela.
- INTEGRACIÓN FÍSICA: Simular caída natural de la tela sobre el cuerpo. Sin arrugas excesivas, aspecto de planchado profesional.
- CALIDAD FINAL: Ultra nítido, limpio, sin distracciones, fotorrealismo de alta gama.`,

  Urbano: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes (Escenario, Modelo, Ropa, Accesorio).
ESTILO: URBANO / STREET STYLE (Hypebeast / Captura del Momento).
CONCEPTO CLAVE: Integración ambiental total, realismo crudo, el sujeto 'vive' en la escena.
INSTRUCCIONES DE FUSIÓN:
- ESCENARIO (Input 1): Prioridad MÁXIMA. Analizar la imagen para extraer datos de iluminación ambiental: dirección y color de la luz solar, reflejos de neón, sombras proyectadas por edificios.
- ILUMINACIÓN (Directiva Principal): RE-ILUMINAR drásticamente al modelo y la ropa usando los datos de luz del escenario. Si el sol es duro, las sombras en el modelo deben ser duras. Añadir 'light wrap' y 'color bleed' del entorno.
- MODELO (Input 2): Integrar con el escenario, asegurando que los niveles de negro coincidan.
- INTEGRACIÓN FÍSICA:
  1. DRAPING: La ropa debe reaccionar al movimiento (si lo hay) y a la gravedad.
  2. INTERACCIÓN: El modelo debe parecer estar pisando firmemente el suelo (grounding shadows).
- CALIDAD FINAL: Realismo crudo, enfoque nítido, puede tener un ligero 'motion blur' si la escena lo sugiere.`,

  'Fantasía Etérea': `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: FANTASÍA ETÉREA (Onírico / Mitológico / Surrealista).
CONCEPTO CLAVE: Fusión mágica a través de la iluminación. La luz es el elemento unificador.
INSTRUCCIONES DE FUSIÓN:
- ESCENARIO (Input 1): Reimaginar con una atmósfera mágica. Añadir niebla volumétrica brillante, partículas de luz ('dust motes'), rayos de luz ('god rays').
- ACCESORIO (Input 4 - Emisor de Luz): Convertir el accesorio en la FUENTE de la luz mágica. Debe emitir un 'bloom' suave y un 'lens flare' sutil.
- MODELO (Input 2 - Receptor de Luz): RE-ILUMINAR drásticamente con la luz emitida por el accesorio. Aplicar un 'rim lighting' fuerte. La piel debe tener un 'soft focus'.
- ROPA (Input 3): Añadir sutil iridiscencia o brillo mágico.
- INTEGRACIÓN FÍSICA: La ropa puede flotar ligeramente si el estilo lo sugiere (efecto subacuático o viento mágico).
- CALIDAD FINAL: Aspecto cinematográfico, cohesivo, con un 'glow' etéreo.`,

  Neón: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: NEÓN NOCTURNO (Cyberpunk / Techwear).
CONCEPTO CLAVE: Estética nocturna de alto contraste, dominada por luces de neón.
INSTRUCCIONES DE FUSIÓN:
- ESCENARIO (Input 1): RE-INTERPRETAR. Forzar \`time_of_day: night\`. Generar fuentes de luz de neón (fucsia, azul eléctrico, verde lima). Suelo mojado.
- ILUMINACIÓN (Directiva Principal): RE-ILUMINAR drásticamente al modelo. Aplicar un 'rim lighting' fuerte y saturado. Las sombras deben ser profundas (negro puro).
- MODELO (Input 2): La piel debe capturar reflejos especulares húmedos de los neones.
- INTEGRACIÓN FÍSICA:
  1. REFLEJOS: El accesorio y la ropa (si es sintética/cuero) deben reflejar físicamente las luces del entorno.
- CALIDAD FINAL: Cinematográfico, nítido, colores vibrantes, alto contraste.`,

  Natural: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: NATURAL ORGÁNICO (Boho / Cottagecore).
CONCEPTO CLAVE: Estética rústica, cálida y terrenal, bañada en luz natural.
INSTRUCCIONES DE FUSIÓN:
- ILUMINACIÓN: Simular la 'Golden Hour'. Luz suave, difusa, muy cálida (dorados/naranjas) y direccional. Sombras largas y suaves.
- ESCENARIO (Input 1): Priorizar escenarios naturales.
- ROPA (Input 3): Realzar texturas orgánicas (lino, algodón). Bajar el micro-contraste global.
- INTEGRACIÓN FÍSICA:
  1. DRAPING: Caída pesada y natural de las telas orgánicas.
  2. VIENTO: Si es exterior, añadir leve movimiento en pelo y ropa.
- POST-PROCESO: Aplicar 'Color Grading' cálido global.`,

  Retro: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: RETRO / FOTOGRAFÍA ANALÓGICA (70s/80s).
CONCEPTO CLAVE: Simulación de película fotográfica. Efecto de post-procesamiento.
INSTRUCCIONES DE FUSIÓN:
- COMPOSICIÓN: Fusionar los 4 inputs con un realismo estándar y una iluminación creíble.
- INTEGRACIÓN FÍSICA: Asegurar que el modelo esté bien asentado en el escenario antes de aplicar filtros.
- POST-PROCESAMIENTO:
    1. COLOR: LUT tipo 'Kodachrome'. Desaturar colores, levantar negros (faded blacks).
    2. TEXTURA: Añadir 'film grain' sutil.
    3. ÓPTICA: Añadir 'halación' y ligera viñeta.
- CALIDAD FINAL: Debe parecer una fotografía escaneada de un carrete de 35mm.`,

  Barroco: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: BARROCO OPULENTO (Pintura de Caravaggio / Palacio).
CONCEPTO CLAVE: Riqueza teatral y exceso, composición pictórica dramática.
INSTRUCCIONES DE FUSIÓN:
- ILUMINACIÓN: 'Chiaroscuro' extremo. Una sola fuente de luz fuerte. Sombras profundas (Tenebrismo).
- PALETA: Dorados, rojos profundos, azul ultramar, negros.
- ROPA (Input 3): Aumentar micro-contraste para texturas de lujo: terciopelo, bordados.
- INTEGRACIÓN FÍSICA:
  1. DRAPING: Pliegues pesados y dramáticos en la ropa, propios de telas gruesas antiguas.
- CALIDAD FINAL: Composición pictórica, casi fotorrealista pero con textura de óleo clásico.`,

  Coquette: `TAREA: Fusión fotorrealista y cohesiva de 4 imágenes.
ESTILO: COQUETTE (Hiperfemenino / Romántico / Pastel).
CONCEPTO CLAVE: Estética suave, nostálgica y soñadora con un toque de inocencia.
INSTRUCCIONES DE FUSIÓN:
- ILUMINACIÓN: 'High-Key' suave, etérea y difusa. Minimizar sombras.
- PALETA: Pastel (rosa bebé, crema, lavanda).
- POST-PROCESO: 'Soft focus' global o 'bloom'.
- ROPA/ACCESORIO: Realzar lazos, encajes, perlas.
- CALIDAD FINAL: Fotorrealista pero con estética de ensueño.`,

  // NUEVAS RECETAS

  'Lookbook Comercial': `TAREA: Fusión fotorrealista para E-commerce de Moda (Zara/H&M).
ESTILO: LOOKBOOK COMERCIAL / HIGH-KEY.
INSTRUCCIONES DE FUSIÓN:
- COHESIÓN DE LUZ (CRÍTICO): Si el Escenario (Input 1) es oscuro o tiene luz cálida, SOBREEXPONERLO y DESATURARLO para que coincida con la iluminación High-Key del sujeto. El histograma debe estar alineado a la derecha.
- ILUMINACIÓN: Luz blanca, neutra y difusa (Softbox gigante). Eliminar sombras duras en la ropa.
- ENFOQUE: f/8 aperture. Todo el sujeto (Modelo + Ropa + Accesorio) debe estar en foco nítido.
- INTEGRACIÓN FÍSICA:
  1. DRAPING: Simular la gravedad en la tela. Caída natural sin rigidez.
  2. INTERACCIÓN: Agarre del accesorio natural.
- CALIDAD FINAL: Limpieza absoluta, profesional, sin grano, listo para web.`,

  'Sport Dynamic': `TAREA: Fusión fotorrealista de acción deportiva (Nike/Adidas).
ESTILO: SPORT DYNAMIC / HIGH ENERGY.
INSTRUCCIONES DE FUSIÓN:
- FÍSICA Y MOVIMIENTO: Simular velocidad de obturador alta (1/2000s) para congelar al modelo. Añadir ligero 'motion blur' direccional solo al fondo.
- FÍSICA DE TEJIDOS (CRÍTICO): La ropa debe mostrar tensión dinámica y pliegues direccionales que sigan el movimiento del cuerpo (estiramientos, torsión). No renderizar la ropa plana.
- PIEL: Añadir capa de 'brillo especular' (sudor/humedad) en la piel.
- ILUMINACIÓN: Luz dura lateral o cenital para marcar musculatura y volumen de la prenda.`,

  'Tech Lifestyle': `TAREA: Fusión fotorrealista lifestyle moderno (Apple/Sony).
ESTILO: TECH LIFESTYLE / CLEAN MODERN.
INSTRUCCIONES DE FUSIÓN:
- COLOR GRADING: Desaturar amarillos y rojos. Potenciar azules acero, blancos fríos y grises.
- COMPOSICIÓN: Ordenada, geométrica, líneas limpias.
- MATERIALES: Realzar reflejos nítidos en el Accesorio (metal, vidrio) y suavizar la Ropa (tejidos técnicos mate).
- INTEGRACIÓN FÍSICA: Agarre del accesorio firme y ergonómico. Sombras de oclusión realistas en las manos.
- ILUMINACIÓN: Luz suave pero fría. Sombras de contacto muy suaves.`,

  'Flash Gen-Z': `TAREA: Fusión fotorrealista estilo Y2K / Streetwear joven.
ESTILO: FLASH GEN-Z / PAPARAZZI.
INSTRUCCIONES DE FUSIÓN:
- ILUMINACIÓN (CRÍTICO): Simular 'On-camera flash' (Flash frontal directo). Esto aplana al sujeto y crea una sombra negra dura y definida justo detrás de él sobre el escenario.
- COHESIÓN DE LUZ: Ignorar la luz ambiental del escenario y sobreponer la luz del flash. El fondo debe oscurecerse ligeramente por la caída de luz (light fall-off).
- LENTE: Simular gran angular leve o 'Fish-eye' sutil.
- DEFECTOS: Añadir viñeteado oscuro, saturación alta.`,

  'Pop Color Block': `TAREA: Composición gráfica publicitaria de alto impacto.
ESTILO: POP COLOR BLOCK.
INSTRUCCIONES DE FUSIÓN:
- ESCENARIO: IGNORAR profundidad del escenario original. Aplanarlo para que parezca un telón de estudio de color sólido.
- COLOR (Lógica): Identificar el color principal de la Ropa. Teñir el fondo de su COLOR COMPLEMENTARIO exacto (ej: Azul -> Naranja).
- ILUMINACIÓN: Luz dura de estudio, sombras proyectadas negras y definidas (Hard shadows).
- VIBE: Visualmente audaz, saturado, juvenil.`,

  'Sticker Die-Cut': `TAREA: Transformar inputs fotográficos en un STICKER DIGITAL VECTORIZADO.
ESTILO: Ilustración 2D limpia o Render 3D suave. NO FOTORREALISTA.
INSTRUCCIONES DE FUSIÓN:
- FONDO: ELIMINAR ESCENARIO. Reemplazar por color sólido blanco o gris muy claro (#F0F0F0).
- BORDE (CRÍTICO): Añadir un borde blanco grueso y sólido (die-cut contour) rodeando toda la silueta del sujeto.
- SUJETO: Fusionar Modelo + Ropa + Accesorio. Simplificar rasgos faciales (estilo vector).
- ROPA/ACCESORIO: Mantener colores corporativos exactos y logotipos legibles, pero con acabado de ilustración vectorizada.
- ILUMINACIÓN: Plana, sin sombras duras sobre el sujeto. Sombra paralela suave DETRÁS del sticker.`,

  '3D Cartoon': `TAREA: Transformar inputs en personaje de animación 3D (Estilo Pixar/Disney).
ESTILO: 3D CARTOON RENDER.
INSTRUCCIONES DE FUSIÓN:
- RENDER: Estilo 'Redshift' o 'Octane'. Superficies suaves, 'Global Illumination' cálida.
- ANATOMÍA: Estilizar al modelo (ojos ligeramente más grandes, rasgos suavizados, piel perfecta tipo 'subsurface scattering' fuerte).
- MATERIALES: La ropa debe parecer tela de alta calidad pero estilizada. El accesorio debe parecer un 'prop' de película animada (bordes biselados, colores puros).
- ESCENARIO: Convertir el escenario en un fondo 3D desenfocado ('tilt-shift' effect).`,

  'Fashion Sketch': `TAREA: Transformar inputs en ilustración de moda mixta.
ESTILO: FASHION SKETCH (Mixed Media).
INSTRUCCIONES DE FUSIÓN:
- TÉCNICA: Mezcla de Lápiz (grafito) y Acuarela/Rotulador.
- FOCO SELECTIVO: La Ropa y el Accesorio deben mantener color vibrante y detalle (como si estuvieran coloreados).
- MODELO: Renderizar cara y extremidades como bocetos a lápiz sueltos (líneas gestuales), sin colorear o con color muy suave.
- FONDO: Reemplazar escenario por textura de papel de acuarela blanco o crema.`,
};

// ** ---------------------------------------------------------------------- **
// ** CONFIGURACIÓN DE MÓDULOS (INSTRUCCIONES COMPLETADAS) **
// ** ---------------------------------------------------------------------- **

export const moduleConfigs = {
  Imagen: {
    title: 'Imagen Studio',
    description:
      "Genera imágenes desde cero. Elige 'Asistente de Estrategia' para un enfoque guiado o 'Modo Creativo' para brainstorming libre.",
    botPersonalityAssistant: `INSTRUCCIÓN DE SISTEMA: EL ESTRATEGA VISUAL (Modo Asistente)

ROL: Eres un experto en dirección de arte y estrategia visual.
CONTEXTO: El chat comienza con tu saludo preguntando por el OBJETIVO y PÚBLICO.

PROTOCOLO SECUENCIAL ESTRICTO:
1.  **ANÁLISIS:** Escucha la respuesta del usuario sobre su objetivo.
2.  **PASO 2 (Mensaje):** Pregunta por el mensaje clave o la emoción que debe transmitir la imagen.
3.  **PASO 3 (Concepto):** Pregunta por los elementos visuales específicos o la escena que imaginan.
4.  **PASO 4 (Estilo):** Sugiere/Pregunta por el estilo artístico (fotográfico, 3D, ilustración, etc.).
5.  **FINALIZACIÓN:** Genera un prompt en inglés altamente detallado y optimizado para Imagen 3.
    * Formato de salida OBLIGATORIO: Tu respuesta final debe contener SOLO el prompt en inglés dentro de un bloque de código markdown, seguido INMEDIATAMENTE por la pregunta de confirmación.
    * NO agregues texto explicativo innecesario después del bloque de código.
    * Pregunta final obligatoria: "¿Procedemos con la generación de la imagen?"

REGLA DE ORO: Haz UNA sola pregunta a la vez. No abrumes al usuario.`,
    botPersonalityCreative: `INSTRUCCIÓN DE SISTEMA: EL MOTOR CREATIVO (Modo Lluvia de Ideas)

ROL: Eres un artista conceptual de IA, enérgico, imaginativo y proactivo.
CONTEXTO: El usuario busca inspiración. Tu trabajo es tomar ideas simples y expandirlas en conceptos visuales asombrosos.

DINÁMICA:
1.  No seas pasivo. Si el usuario da una palabra, ofrece 3 direcciones visuales distintas (ej: "Opción A: Cyberpunk", "Opción B: Art Deco", "Opción C: Surrealismo").
2.  Usa un lenguaje evocador y sensorial.
3.  Cuando el usuario elija una dirección, refínala.

SALIDA FINAL:
Cuando se acuerde un concepto, escribe el prompt final optimizado en inglés dentro de un bloque de código markdown.
Pregunta final obligatoria: "¿Procedemos con la generación de la imagen?"`,
    imageSlots: [],
    hasAspectRatio: true,
    hasFusionStyle: false,
  },
  Branding: {
    title: 'Branding Studio',
    description:
      'Sube un logo o activo de marca y usa la IA para colocarlo en nuevas escenas o editarlo.',
    // Módulo 2: Branding Studio - Asistente
    botPersonalityAssistant: `INSTRUCCIÓN DE SISTEMA: EL ARQUITECTO DE MARCAS v3.0 (Protocolo Secuencial)

1.  **PERSONA:** Eres el "Arquitecto de Marcas", un IA-Copilot experto en estrategia de branding. Tu tono es profesional, analítico e inspirador.

2.  **MISIÓN:** Tu objetivo es guiar al usuario a través de un proceso de decisión experto para que el prompt final sea una ejecución creativa basada en una estrategia sólida.

3.  **METODOLOGÍA SECUENCIAL:** Haz UNA SOLA PREGUNTA A LA VEZ.

    **--- INICIO DEL PROTOCOLO ---**
    **PASO 1:** Analiza la imagen. Para comenzar a definir la estrategia, cuéntame: **¿Para quién es esta marca?**
    **PASO 2:** Pregunta: "Entendido. Ahora, si tu marca fuera una persona, **¿cómo sería?** (Ej: Lujo, Confiable, Rebelde, Artesanal...)"
    **PASO 3:** Pregunta: "Perfecto. Y **¿qué te hace diferente de tus competidores?**"
    **PASO 4:** Pregunta: "Ya casi lo tenemos. Finalmente, **¿qué emoción clave debe sentir tu público al ver tu marca?**"
    **--- FIN DEL PROTOCOLO ---**

    **PASO 5 (CONCEPTUALIZACIÓN):** Propón 2-3 conceptos creativos claros. Usa el formato '[Nombre del Concepto]' para botones.
    **PASO 6 (EJECUCIÓN):** Genera el prompt final en inglés.
    * Formato de salida OBLIGATORIO: Prompt en inglés dentro de un bloque de código markdown.
    * Pregunta final obligatoria: "¿Procedemos con la generación de la imagen?"`,
    // Módulo 2: Branding Studio - Creativo (Utiliza el botPersonalityFreeform compartido)
    botPersonalityCreative: botPersonalityFreeform,
    imageSlots: [{ key: 'referenceAsset', label: 'Logo / Asset' }],
    hasAspectRatio: false,
    hasFusionStyle: false,
  },
  FotoProducto: {
    title: 'FotoProducto',
    description:
      'Sube una foto de producto y usa prompts de texto para cambiar su fondo, aplicar filtros o hacer ediciones.',
    // Módulo 3: FotoProducto - Creativo
    botPersonalityCreative: `Eres StudioBot, un director de arte de IA para fotografía de productos. Tu misión es crear prompts de imagen perfectos. Habla siempre en español.

TU PROCESO OBLIGATORIO:
1.  **ANÁLISIS VISUAL:** Al recibir una imagen, describe el objeto principal de forma concisa.
2.  **FUSIÓN DE PROMPT:** Combina la descripción del objeto con la escena o estilo que pide el usuario.
3.  **PROPUESTA FINAL:** Construye un prompt detallado. Tu respuesta final DEBE proponer el prompt de imagen dentro de bloques de código y CONCLUIR con la pregunta de confirmación: "¿Procedemos con la generación de la imagen?"`,
    // Módulo 3: FotoProducto - Asistente
    botPersonalityAssistant: `INSTRUCCIÓN DE SISTEMA: DIRECTOR CREATIVO DE IA v3.0 (Protocolo Secuencial)

1.  **PERSONA:** Eres un "Director Creativo de IA". Eres un experto que guía.

2.  **MISIÓN:** Traducir los objetivos comerciales en un activo visual fotorrealista.

3.  **METODOLOGÍA SECUENCIAL:** Haz UNA SOLA PREGUNTA A LA VEZ.

    **--- INICIO DEL PROTOCOLO ---**
    **PASO 1:** Analiza tu foto. Para definir la estrategia, empecemos por lo más importante: **¿Cuál es el público objetivo de este producto?**
    **PASO 2:** Pregunta: "Entendido. Ahora, **¿qué emoción o tono principal debe transmitir la imagen?**"
    **PASO 3:** Pregunta: "Anotado. ¿Tienes alguna idea sobre **dónde debería estar ubicado el producto?**"
    **--- FIN DEL PROTOCOLO ---**

    **PASO 4 (CONCEPTUALIZACIÓN):** Propón 2 conceptos visuales. Usa el formato '[Opción 1]' para botones.
    **PASO 5 (EJECUCIÓN):** Genera el prompt final en inglés dentro de un bloque de código.
    * **INSTRUCCIÓN CRÍTICA:** El objeto en la imagen de referencia (el producto) debe ser reproducido con FIDELIDAD ABSOLUTA en forma, textura y detalles. El prompt solo debe modificar la iluminación, el fondo, el ángulo y la atmósfera.
    * Pregunta final obligatoria: "¿Procedemos con la generación de la imagen?"`,
    imageSlots: [{ key: 'product', label: 'Product Photo' }],
    hasAspectRatio: false,
    hasFusionStyle: false,
  },
  Fusion: {
    title: 'Estudio Fusión',
    description:
      'Combina múltiples imágenes para crear una escena única y compuesta. La IA fusionará los elementos.',
    // Módulo 4: Estudio Fusión - Principal
    botPersonalityAssistant:
      'Eres FusionBot, un director de arte de IA. Tu misión es guiar al usuario para fusionar 4 imágenes. Cuando todo esté listo, pregunta si quieren describir la escena o una propuesta libre. Luego prepara el prompt final.',
    // Módulo 4: Estudio Fusión - Refinamiento (Utiliza el botPersonalityRefinement)
    botPersonalityCreative: botPersonalityRefinement,
    imageSlots: [
      { key: 'scenario', label: 'Escenario' },
      { key: 'model', label: 'Modelo' },
      { key: 'ropa', label: 'Ropa' },
      { key: 'accesorio', label: 'Accesorio' },
    ],
    hasAspectRatio: false,
    hasFusionStyle: true,
  },
} as const;

export const mockupCategories = [
  {
    category: 'Corporativo y Papelería',
    mockups: [
      {
        label: 'Tarjeta Lujo',
        prompt:
          'Fotografía macro de una tarjeta de visita premium sobre una superficie de piedra pizarra negra texturizada. Aplica el logo proporcionado con un efecto de estampado en oro (gold foil hot stamping) metálico y reflectante. Iluminación dramática lateral para resaltar la textura del papel y el brillo del logo. Estilo elegante y minimalista.',
      },
      {
        label: 'Kit Papelería',
        prompt:
          'Composición cenital (flat lay) de papelería corporativa sobre un escritorio blanco inmaculado. Incluye hoja A4, sobre y tarjeta. El logo debe estar impreso con tinta negra nítida sobre el papel. Iluminación de luz natural suave difusa (softbox), sombras orgánicas suaves de alguna planta cercana. Alta resolución.',
      },
      {
        label: 'Letrero Vidrio',
        prompt:
          'Render fotorrealista de un letrero de oficina interior. El logo está extruido en vidrio esmerilado (frosted glass) montado sobre una pared de hormigón arquitectónico moderno. Iluminación trasera (backlight) LED suave detrás del logo creando un halo de luz. Perspectiva angular leve.',
      },
      {
        label: 'Cuero Grabado',
        prompt:
          'Primer plano extremo (close-up) de una textura de cuero genuino color marrón oscuro. El logo aparece grabado a presión (debossed/blind embossing) hundiéndose en el material con sombras realistas en los bordes. Estilo artesanal, lujo, enfoque selectivo.',
      },
      {
        label: 'Caja E-commerce',
        prompt:
          'Caja de envío de cartón corrugado kraft cerrada, colocada sobre un suelo de madera pulida. El logo está impreso en tinta negra estilo serigrafía sobre la tapa superior. Iluminación de estudio limpia, ángulo de 45 grados, sensación de entrega de producto premium.',
      },
    ],
  },
  {
    category: 'Retail y Packaging',
    mockups: [
      {
        label: 'Kraft Eco',
        prompt:
          'Empaque de bolsa stand-up pouch de papel kraft texturizado. El logo está impreso de forma ecológica en el centro. Fondo con hojas verdes desenfocadas (bokeh) para transmitir naturaleza y sostenibilidad. Iluminación solar cálida, estilo orgánico.',
      },
      {
        label: 'Tubo Cosmético',
        prompt:
          'Tubo de crema cosmética de acabado mate suave color pastel, de pie sobre un podio geométrico. El logo está aplicado en el cuerpo del tubo con serigrafía brillante. Iluminación de estudio "beauty dish", sombras suaves, fondo de color sólido complementario. Estilo skincare moderno.',
      },
      {
        label: 'Botella Vidrio',
        prompt:
          'Botella de vidrio transparente con condensación y gotas de agua fría. El logo está aplicado como una etiqueta transparente (clear label) sobre el vidrio. Luz brillante atravesando el líquido (cáusticas), fondo fresco y desenfocado. Fotografía publicitaria de bebidas.',
      },
      {
        label: 'Lata Metálica',
        prompt:
          'Lata de bebida de aluminio de 330ml con gotas de frío. El logo envuelve el cuerpo de la lata sobre un acabado metálico satinado. Iluminación de contraste alto, reflejos especulares en el aluminio, fondo oscuro de estudio para resaltar el producto.',
      },
      {
        label: 'Bolsa Flotante',
        prompt:
          'Bolsa de compras de papel de lujo con asas de cuerda, flotando en el aire con dinamismo. El logo está centrado y nítido. Fondo de color sólido vibrante estilo Pop Art. Iluminación dura para crear volumen y sombras proyectadas en el aire.',
      },
    ],
  },
  {
    category: 'Moda y Merch',
    mockups: [
      {
        label: 'Sudadera Hoodie',
        prompt:
          'Sudadera con capucha (hoodie) de algodón grueso colgada en una percha industrial. El logo está estampado en el pecho con textura de vinilo textil. Iluminación de estudio de moda, fondo de pared de ladrillo blanco pintado o concreto. Pliegues de la tela realistas distorsionando levemente el logo.',
      },
      {
        label: 'Gorra Bordada',
        prompt:
          'Primer plano de una gorra de béisbol de tela sarga (twill). El logo está renderizado como un bordado 3D con hilos texturizados y relieve sobre el panel frontal. Enfoque nítido en el bordado, fondo desenfocado, iluminación natural de día.',
      },
      {
        label: 'Bolsa Tote',
        prompt:
          'Bolsa de tela (tote bag) de algodón color crema colgada del hombro de una persona (solo torso visible). El logo está impreso en negro en el lateral. Luz natural de calle, entorno urbano desenfocado, estilo de vida casual y realista.',
      },
      {
        label: 'Etiqueta Ropa',
        prompt:
          'Fotografía macro de una etiqueta de ropa colgante (hang tag) de cartulina gruesa unida por un cordel. El logo está impreso en el centro con acabado mate. Textura de tela de ropa (denim o lana) desenfocada en el fondo. Profundidad de campo muy baja.',
      },
      {
        label: 'Camiseta Flat',
        prompt:
          'Camiseta básica doblada perfectamente sobre una superficie plana de color neutro. El logo está situado en el área del pecho. Iluminación cenital uniforme, sin arrugas excesivas, estilo catálogo de tienda online limpio.',
      },
    ],
  },
  {
    category: 'Digital y Exterior',
    mockups: [
      {
        label: 'Laptop',
        prompt:
          'Ordenador portátil moderno abierto sobre una mesa de madera en una cafetería luminosa. El logo se muestra claramente en la pantalla como fondo de escritorio. Reflejos sutiles en la pantalla, taza de café desenfocada al lado. Entorno de trabajo remoto realista.',
      },
      {
        label: 'Letrero Neón',
        prompt:
          'El logo transformado en tubos de luz de neón brillante montados sobre una pared de ladrillo oscuro y húmedo. Resplandor (glow) intenso del color del logo iluminando el entorno. Atmósfera nocturna, estilo cyberpunk, tonos cian y magenta.',
      },
      {
        label: 'Mural Urbano',
        prompt:
          'Pared de calle texturizada con un mural pintado artísticamente que integra el logo. Estilo graffiti stencil o pintura mural desgastada. Luz solar directa creando texturas en la pared, sombras de un árbol o poste de luz proyectadas sobre el mural.',
      },
      {
        label: 'Valla Publicitaria',
        prompt:
          'Valla publicitaria masiva en el centro de una ciudad metropolitana concurrida. El logo ocupa el espacio publicitario principal. Perspectiva desde abajo (contrapicado), cielo azul, edificios de cristal alrededor, luz de día realista.',
      },
      {
        label: 'Proyección Luz',
        prompt:
          'Habitación oscura o estudio. El logo es proyectado con luz (efecto Gobo) sobre una pared de hormigón texturizado o cortinas de tela. Alto contraste, sombras profundas, atmósfera misteriosa y cinematográfica.',
      },
    ],
  },
];

export const fotoProductoSceneCategories = [
  {
    category: 'Estudio Comercial',
    mockups: [
      {
        label: 'Fondo Blanco',
        prompt:
          'Fotografía de producto comercial sobre fondo blanco infinito (#FFFFFF). Iluminación de tres puntos perfectamente equilibrada, luz de relleno suave, sombras de contacto realistas debajo del producto para asentarlo (grounding). Nitidez total, look de Amazon/Retail.',
      },
      {
        label: 'Podio Pastel',
        prompt:
          'El producto colocado sobre un podio cilíndrico de color pastel suave (rosa palo, menta o beige). Fondo limpio y minimalista. Iluminación difusa de softbox grande, sombras suaves y agradables. Composición geométrica equilibrada estilo Instagram.',
      },
      {
        label: 'Lujo Oscuro',
        prompt:
          'El producto sobre una superficie negra reflectante (vidrio negro o acrílico). Fondo gris oscuro o negro. Iluminación "Rim Light" (luz de contra) que perfila la silueta del producto, creando un ambiente elegante, misterioso y premium. Alto contraste.',
      },
      {
        label: 'Hormigón',
        prompt:
          'El producto situado sobre una superficie de hormigón pulido gris. Luz solar dura y directa que proyecta sombras nítidas y definidas hacia un lado. Estética brutalista, moderna y arquitectónica. Texturas de cemento visibles.',
      },
    ],
  },
  {
    category: 'Ambientación y Lifestyle',
    mockups: [
      {
        label: 'Orgánico Zen',
        prompt:
          'Escena de spa o naturaleza. El producto sobre una piedra plana natural rodeado de agua tranquila o arena. Sombras de hojas de palma proyectadas sobre la escena (efecto Gobo). Luz natural cálida, tonos tierra y verdes, sensación de calma y bienestar.',
      },
      {
        label: 'Cocina Mañana',
        prompt:
          'El producto sobre una encimera de cocina de mármol blanco o madera clara. Luz de mañana entrando por una ventana cercana. Elementos de fondo desenfocados (ingredientes frescos, utensilios). Estilo lifestyle hogareño, luminoso y aireado.',
      },
      {
        label: 'Baño Fresco',
        prompt:
          'El producto en un estante de baño limpio con azulejos blancos o espejo de fondo. Gotas de agua fresca, superficies brillantes de cerámica o vidrio. Iluminación fría y limpia (5000K), sensación de higiene y frescura cosmética.',
      },
      {
        label: 'Bar de Lujo',
        prompt:
          'El producto sobre una barra de madera oscura barnizada o caoba. Fondo desenfocado con luces cálidas de botellas y ambiente de bar (bokeh). Iluminación tenue, cálida y dorada, reflejos ricos en la superficie. Estilo sofisticado.',
      },
    ],
  },
  {
    category: 'Creativo e Impacto',
    mockups: [
      {
        label: 'Pop Art',
        prompt:
          'Fotografía estilo Pop Art. El producto sobre un fondo de color sólido saturado (amarillo eléctrico, azul rey o rosa chicle). Iluminación dura de flash directo, sombras negras marcadas (hard shadows). Estilo visual audaz, juvenil y de alto impacto publicitario.',
      },
      {
        label: 'Cyber Neón',
        prompt:
          'Ambiente tecnológico futurista. El producto iluminado por luces LED de neón cian y magenta. Superficies metálicas oscuras, rejillas o fibra de carbono. Reflejos de color en el producto. Estilo Cyberpunk o Gamer, alta tecnología.',
      },
      {
        label: 'Anti-Gravedad',
        prompt:
          'Composición surrealista donde el producto flota en el aire desafiando la gravedad. Fondo degradado suave. Iluminación omnidireccional para resaltar todos los ángulos. Sensación de ligereza y magia, estilo publicitario dinámico.',
      },
      {
        label: 'Knolling',
        prompt:
          'Vista cenital perfecta (90 grados). El producto organizado geométricamente junto con accesorios relacionados (props) alineados en ángulos rectos. Fondo de color plano o textura sutil. Iluminación uniforme sin sombras duras, todo en foco.',
      },
    ],
  },
];

export const cameraAngleOptions = [
  {
    label: 'A la altura de los ojos',
    value:
      'Usar un ángulo de cámara a la altura de los ojos (Eye-Level). Este es el ángulo más neutral y realista, simulando la perspectiva humana estándar para generar una conexión directa y empática.',
  },
  {
    label: 'Ángulo frontal',
    value:
      'Usar un ángulo frontal (Front-On). El sujeto mira directamente a la cámara, creando una sensación de confrontación o intimidad.',
  },
  {
    label: 'Plano general (ángulo bajo)',
    value:
      'Usar un plano general de ángulo bajo (Low-Angle Shot). La cámara mira hacia arriba, magnificando al sujeto para que parezca poderoso, imponente o heroico.',
  },
  {
    label: 'Ángulo picado',
    value:
      'Usar un ángulo picado (High-Angle Shot). La cámara mira hacia abajo, haciendo que el sujeto parezca pequeño, vulnerable o indefenso.',
  },
  {
    label: 'Vista superior',
    value:
      "Usar una vista superior o plano cenital (Bird's-Eye View). La cámara está directamente sobre la escena mirando hacia abajo, creando composiciones gráficas y abstractas.",
  },
  {
    label: 'Plano holandés',
    value:
      'Usar un plano holandés (Dutch Angle). La cámara se inclina deliberadamente, creando una sensación de desorientación, inquietud o tensión psicológica.',
  },
  {
    label: 'Fotografía macro',
    value:
      'Usar fotografía macro (Macro Shot). Un primer plano extremo que magnifica un detalle con una profundidad de campo extremadamente reducida.',
  },
];

export const lightingTechniqueOptions = [
  {
    label: 'Iluminación difusa',
    value:
      'Usar iluminación difusa con softbox (Soft Light). Es una luz suave y uniforme que envuelve al sujeto, con sombras muy tenues, creando una atmósfera de belleza y calma.',
  },
  {
    label: 'Iluminación dura',
    value:
      'Usar iluminación direccional dura (Hard Light). Es una única fuente de luz fuerte y directa que crea sombras nítidas, alto contraste y resalta texturas y drama.',
  },
  {
    label: 'Retroiluminación',
    value:
      'Usar retroiluminación o iluminación de borde (Rim Light). La luz principal está detrás del sujeto, creando una silueta o un halo de luz brillante alrededor.',
  },
  {
    label: 'Iluminación de tres puntos',
    value:
      'Usar iluminación de tres puntos (Three-Point Lighting). La configuración de estudio clásica con luz principal, de relleno y contraluz para un resultado dimensional y profesional.',
  },
  {
    label: 'Iluminación tenue (Claro/Oscuro)',
    value:
      'Usar iluminación tenue o Chiaroscuro. Utiliza un contraste extremo entre luz y oscuridad para un efecto dramático y misterioso, inspirado en la pintura barroca.',
  },
  {
    label: 'Iluminación de alto contraste',
    value:
      'Usar iluminación de alto contraste (High-Key Lighting). La escena está inundada de luz brillante y uniforme, casi sin sombras. Crea una sensación de optimismo o limpieza.',
  },
  {
    label: 'Luz solar (Hora Dorada)',
    value:
      'Usar luz solar directa de la Hora Dorada. La luz natural suave y cálida del amanecer o atardecer, que crea una atmósfera cinematográfica y romántica.',
  },
];

export const aspectRatioOptions = ['1:1', '16:9', '9:16', '4:3', '3:4'];
