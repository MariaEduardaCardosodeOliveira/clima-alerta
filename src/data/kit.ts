export type Household = { pessoas: number; pets: number; dias: number };
export type KitItem = { id: string; titulo: string; detalhe: string; icone: string; exemplos: string[] };

export function buildKit(h: Household): KitItem[] {
  const agua = h.pessoas * 4 * h.dias + h.pets * 1 * h.dias;
  const items: KitItem[] = [
    {
      id: 'agua', titulo: `Água: ${agua} L`, detalhe: `4 L por pessoa por dia${h.pets ? ', 1 L por pet' : ''}`, icone: 'water',
      exemplos: ['Galões de 5 L lacrados', 'Garrafas de água mineral', 'Troque a cada 6 meses', 'Encha baldes e a caixa antes do temporal'],
    },
    {
      id: 'comida', titulo: 'Comida que não estraga', detalhe: `Para ${h.dias} dias, sem precisar de geladeira`, icone: 'fast-food',
      exemplos: ['Enlatados (atum, sardinha, milho, feijão)', 'Biscoitos e bolachas', 'Barrinhas de cereal', 'Pasta de amendoim', 'Leite em caixinha', 'Frutas secas e castanhas', 'Abridor de lata manual'],
    },
    {
      id: 'lanterna', titulo: 'Lanterna e pilhas', detalhe: 'Não use vela no temporal', icone: 'flashlight',
      exemplos: ['Uma lanterna por pessoa', 'Pilhas reserva do tamanho certo', 'Lâmpada recarregável de emergência'],
    },
    {
      id: 'powerbank', titulo: 'Power bank carregado', detalhe: 'Recarregue todo mês', icone: 'battery-charging',
      exemplos: ['Power bank de 10.000 mAh ou mais', 'Cabo do seu celular', 'Carregador de carro'],
    },
    {
      id: 'remedios', titulo: 'Remédios', detalhe: 'De uso contínuo, para 7 dias', icone: 'medkit',
      exemplos: ['Remédios de uso contínuo (pressão, diabetes, etc.)', 'Cópia das receitas', 'Analgésico e antitérmico', 'Curativos, gaze e esparadrapo', 'Álcool 70% e antisséptico', 'Soro de reidratação'],
    },
    {
      id: 'documentos', titulo: 'Documentos', detalhe: 'Em saco plástico fechado', icone: 'document-text',
      exemplos: ['RG e CPF de todos', 'Cartão do SUS', 'Certidões de nascimento ou casamento', 'Escritura ou contrato de aluguel', 'Apólice de seguro da casa', 'Foto dos documentos salva na nuvem'],
    },
    {
      id: 'lona', titulo: 'Lona e corda', detalhe: 'Para cobrir o telhado ou janela quebrada', icone: 'home',
      exemplos: ['Lona de 4 x 4 m ou maior', 'Corda ou fita forte', 'Fita silver tape', 'Luvas de trabalho'],
    },
    {
      id: 'radio', titulo: 'Rádio a pilha', detalhe: 'Se o celular ficar sem sinal', icone: 'radio',
      exemplos: ['Rádio AM/FM a pilha', 'Anote as rádios locais de Apucarana', 'Apito para pedir ajuda'],
    },
  ];
  if (h.pets)
    items.push({
      id: 'pet', titulo: 'Ração e coleira', detalhe: `Para ${h.pets} ${h.pets > 1 ? 'pets' : 'pet'}`, icone: 'paw',
      exemplos: ['Ração para os mesmos dias', 'Coleira com plaquinha e telefone', 'Guia e caixa de transporte', 'Remédios do pet', 'Foto do pet (caso se perca)'],
    });
  return items;
}

export function progress(items: KitItem[], checked: Record<string, boolean>) {
  const done = items.filter((i) => checked[i.id]).length;
  return { done, total: items.length, pct: items.length ? done / items.length : 0 };
}
