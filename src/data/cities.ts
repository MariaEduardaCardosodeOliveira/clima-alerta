// Cidades do Paraná com código IBGE (usado nos avisos do INMET) e centro aproximado.
export type City = { nome: string; ibge: string; lat: number; lon: number };

export const CIDADES_PR: City[] = [
  { nome: 'Apucarana', ibge: '4101408', lat: -23.5508, lon: -51.4607 },
  { nome: 'Arapongas', ibge: '4101507', lat: -23.4153, lon: -51.4259 },
  { nome: 'Londrina', ibge: '4113700', lat: -23.3045, lon: -51.1696 },
  { nome: 'Maringá', ibge: '4115200', lat: -23.4205, lon: -51.9333 },
  { nome: 'Cambé', ibge: '4103701', lat: -23.2766, lon: -51.2798 },
  { nome: 'Ponta Grossa', ibge: '4119905', lat: -25.0916, lon: -50.1668 },
  { nome: 'Curitiba', ibge: '4106902', lat: -25.4284, lon: -49.2733 },
  { nome: 'Cascavel', ibge: '4104808', lat: -24.9555, lon: -53.4552 },
  { nome: 'Foz do Iguaçu', ibge: '4108304', lat: -25.5469, lon: -54.5882 },
  { nome: 'Guarapuava', ibge: '4109401', lat: -25.3907, lon: -51.4628 },
];

export function findCity(nome: string): City | undefined {
  const n = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  return CIDADES_PR.find((c) => c.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() === n);
}
