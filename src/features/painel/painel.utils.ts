const SIGLAS_PRESERVADAS = new Set([
  "GUT",
  "5W2H",
  "NR-12",
  "PCP",
  "RH",
  "CNC",
  "MIG/MAG",
]);

/**
 * Converte texto para Sentence case (primeira letra maiúscula e restante minúscula),
 * preservando siglas técnicas conhecidas.
 */
export function formatSentenceCase(texto: string): string {
  const limpo = texto.trim();
  if (!limpo) return "";

  const palavras = limpo.split(/\s+/);
  return palavras
    .map((palavra, idx) => {
      const upper = palavra.toUpperCase();
      if (SIGLAS_PRESERVADAS.has(upper)) {
        return upper;
      }

      const lower = palavra.toLowerCase();
      if (idx === 0) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return lower;
    })
    .join(" ");
}
