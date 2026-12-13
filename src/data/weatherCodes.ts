// Códigos de tempo da OMM (usados pelo Open-Meteo) em português simples.
export type Sky = 'sol' | 'sol-nuvem' | 'nuvem' | 'chuva' | 'tempestade' | 'neblina' | 'noite';

export function describeCode(code: number, isDay = true): { label: string; sky: Sky } {
  if (code === 0) return { label: isDay ? 'Céu limpo' : 'Noite limpa', sky: isDay ? 'sol' : 'noite' };
  if (code === 1 || code === 2) return { label: 'Sol entre nuvens', sky: isDay ? 'sol-nuvem' : 'noite' };
  if (code === 3) return { label: 'Nublado', sky: 'nuvem' };
  if (code === 45 || code === 48) return { label: 'Neblina', sky: 'neblina' };
  if (code >= 51 && code <= 57) return { label: 'Garoa', sky: 'chuva' };
  if (code >= 61 && code <= 67) return { label: code >= 65 ? 'Chuva forte' : 'Chuva', sky: 'chuva' };
  if (code >= 71 && code <= 77) return { label: 'Neve', sky: 'nuvem' };
  if (code >= 80 && code <= 82) return { label: 'Pancadas de chuva', sky: 'chuva' };
  if (code >= 95) return { label: code >= 96 ? 'Tempestade com granizo' : 'Tempestade', sky: 'tempestade' };
  return { label: 'Tempo variável', sky: 'nuvem' };
}
