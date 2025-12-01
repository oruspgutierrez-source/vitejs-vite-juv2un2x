import * as React from 'react';

export const parseErrorMessage = (err: unknown): string => {
  let errorMessage = 'An unknown error occurred.';
  if (err instanceof Error) {
    errorMessage = err.message;
  } else if (typeof err === 'string') {
    errorMessage = err;
  }

  if (
    errorMessage.includes('RESOURCE_EXHAUSTED') ||
    errorMessage.includes('"code":429')
  ) {
    return 'Límite de cuota de API excedido. Por favor, revisa tu plan y facturación en Google AI Studio y vuelve a intentarlo más tarde.';
  }

  try {
    const parsed = JSON.parse(errorMessage);
    if (parsed.error && parsed.error.message) {
      return parsed.error.message;
    }
  } catch (e) {
    // Not a JSON error, return the original message
  }

  return errorMessage;
};

// Utility to format text with bold (**text**) and line breaks, keeping it INLINE to work with buttons
export const formatMessageText = (text: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  const lines = text.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) {
      nodes.push(React.createElement('br', { key: `br-${lineIndex}` }));
    }

    if (!line) return;

    // Split by bold markers
    const parts = line.split(/(\*\*.*?\*\*)/g);

    parts.forEach((part, partIndex) => {
      if (!part) return;

      if (part.startsWith('**') && part.endsWith('**')) {
        nodes.push(
          React.createElement(
            'strong',
            {
              key: `strong-${lineIndex}-${partIndex}`,
              className: 'font-bold text-brand-accent/90',
            },
            part.slice(2, -2)
          )
        );
      } else {
        nodes.push(
          React.createElement(
            'span',
            {
              key: `span-${lineIndex}-${partIndex}`,
            },
            part
          )
        );
      }
    });
  });

  return nodes;
};
