export type Household = { pessoas: number; pets: number; dias: number };
export type KitItem = { id: string; titulo: string; detalhe: string; icone: string };

export function buildKit(h: Household): KitItem[] {
  const agua = h.pessoas * 4 * h.dias + h.pets * 1 * h.dias;
  const items: KitItem[] = [
    { id: 'agua', titulo: `Água: ${agua} L`, detalhe: `4 L por pessoa por dia${h.pets ? ', 1 L por pet' : ''}`, icone: 'water' },
    { id: 'comida', titulo: 'Comida que não estraga', detalhe: `Para ${h.dias} dias`, icone: 'fast-food' },
    { id: 'lanterna', titulo: 'Lanterna e pilhas', detalhe: 'Não use vela no temporal', icone: 'flashlight' },
    { id: 'powerbank', titulo: 'Power bank carregado', detalhe: 'Recarregue todo mês', icone: 'battery-charging' },
    { id: 'remedios', titulo: 'Remédios', detalhe: 'De uso contínuo, para 7 dias', icone: 'medkit' },
    { id: 'documentos', titulo: 'Documentos', detalhe: 'Em saco plástico fechado', icone: 'document-text' },
    { id: 'lona', titulo: 'Lona e corda', detalhe: 'Para cobrir o telhado', icone: 'home' },
    { id: 'radio', titulo: 'Rádio a pilha', detalhe: 'Se o celular ficar sem sinal', icone: 'radio' },
  ];
  if (h.pets) items.push({ id: 'pet', titulo: 'Ração e coleira', detalhe: `Para ${h.pets} ${h.pets > 1 ? 'pets' : 'pet'}`, icone: 'paw' });
  return items;
}

export function progress(items: KitItem[], checked: Record<string, boolean>) {
  const done = items.filter((i) => checked[i.id]).length;
  return { done, total: items.length, pct: items.length ? done / items.length : 0 };
}
