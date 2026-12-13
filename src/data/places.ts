export type HelpPoint = {
  id: string;
  tipo: 'lona' | 'abrigo' | 'agua' | 'saude' | 'defesa';
  nome: string;
  detalhe: string;
  cidade: string;
  busca: string; // texto para abrir no app Mapas
  confirmado: boolean;
  fonte?: string;
};

// Pontos reais citados pela Agência Estadual de Notícias em 22/09/2026.
// Ficam marcados como "do último temporal" até a prefeitura confirmar os pontos do próximo.
export const PONTOS_APUCARANA: HelpPoint[] = [
  { id: 'bbm11', tipo: 'lona', nome: '11º Batalhão de Bombeiros', detalhe: 'Lona e telha no temporal de 22/09/2026', cidade: 'Apucarana', busca: '11º Batalhão de Bombeiro Militar Apucarana', confirmado: false, fonte: 'AEN, 22/09/2026' },
  { id: 'patio', tipo: 'lona', nome: 'Pátio de máquinas da prefeitura', detalhe: 'Lona e telha no temporal de 22/09/2026', cidade: 'Apucarana', busca: 'Pátio de máquinas Prefeitura de Apucarana', confirmado: false, fonte: 'AEN, 22/09/2026' },
  { id: 'defesa', tipo: 'defesa', nome: 'Defesa Civil', detalhe: 'Ligue 199 para vistoria e ajuda', cidade: 'Apucarana', busca: 'Defesa Civil Apucarana', confirmado: true },
  { id: 'upa', tipo: 'saude', nome: 'UPA', detalhe: 'Atendimento de urgência', cidade: 'Apucarana', busca: 'UPA Apucarana', confirmado: true },
];

export const TIPO_LABEL: Record<HelpPoint['tipo'], string> = {
  lona: 'Lona e telha',
  abrigo: 'Abrigo',
  agua: 'Água',
  saude: 'Saúde',
  defesa: 'Defesa Civil',
};
