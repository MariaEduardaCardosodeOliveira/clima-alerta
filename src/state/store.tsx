import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { Household } from '../data/kit';

export type Place = { nome: string; bairro: string; lat: number; lon: number; ibge?: string; apelido?: string };
export type Contact = { id: string; nome: string; telefone: string; status?: 'bem' | 'enviado' | 'sem-resposta'; atualizado?: number };
export type DamagePhoto = { id: string; uri: string; rotulo: string; takenAt: number; lat?: number; lon?: number };
export type Report = { id: string; tipo: string; nota: string; foto?: string; lat?: number; lon?: number; criadoEm: number };

export type State = {
  pronto: boolean; // já carregou do armazenamento
  onboarded: boolean;
  meuNome: string;
  local: Place | null;
  outrosLocais: Place[];
  avisos: boolean;
  tiposAlerta: { vento: boolean; chuva: boolean; calor: boolean; frio: boolean; silencioso: boolean };
  escalaTexto: 1 | 1.15 | 1.3;
  tema: 'claro' | 'escuro' | 'sistema';
  contatos: Contact[];
  casa: Household;
  kit: Record<string, boolean>;
  estragos: DamagePhoto[];
  relatos: Report[];
  ultimoEstouBem: number | null;
  mensagem: { id: string; texto: string; local: boolean }; // escolha da tela Família
};

export const initialState: State = {
  pronto: false,
  onboarded: false,
  meuNome: '',
  local: null,
  outrosLocais: [],
  avisos: true,
  tiposAlerta: { vento: true, chuva: true, calor: true, frio: false, silencioso: true },
  escalaTexto: 1,
  tema: 'sistema',
  contatos: [],
  casa: { pessoas: 3, pets: 0, dias: 3 },
  kit: {},
  estragos: [],
  relatos: [],
  ultimoEstouBem: null,
  mensagem: { id: 'bem', texto: '', local: true },
};

type Action =
  | { type: 'carregar'; state: Partial<State> }
  | { type: 'set'; patch: Partial<State> }
  | { type: 'kit'; id: string }
  | { type: 'contato+'; c: Contact }
  | { type: 'contato-'; id: string }
  | { type: 'contatosStatus'; status: Contact['status']; at: number }
  | { type: 'estrago+'; p: DamagePhoto }
  | { type: 'estrago-'; id: string }
  | { type: 'relato+'; r: Report };

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'carregar':
      return { ...s, ...a.state, pronto: true };
    case 'set':
      return { ...s, ...a.patch };
    case 'kit':
      return { ...s, kit: { ...s.kit, [a.id]: !s.kit[a.id] } };
    case 'contato+':
      return { ...s, contatos: [...s.contatos, a.c] };
    case 'contato-':
      return { ...s, contatos: s.contatos.filter((c) => c.id !== a.id) };
    case 'contatosStatus':
      return { ...s, ultimoEstouBem: a.at, contatos: s.contatos.map((c) => ({ ...c, status: a.status, atualizado: a.at })) };
    case 'estrago+':
      return { ...s, estragos: [a.p, ...s.estragos] };
    case 'estrago-':
      return { ...s, estragos: s.estragos.filter((p) => p.id !== a.id) };
    case 'relato+':
      return { ...s, relatos: [a.r, ...s.relatos] };
  }
}

const KEY = 'clima-alerta:estado:v1';
const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => dispatch({ type: 'carregar', state: raw ? JSON.parse(raw) : {} }))
      .catch(() => dispatch({ type: 'carregar', state: {} }));
  }, []);

  useEffect(() => {
    if (!state.pronto) return;
    const { pronto, ...rest } = state;
    AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore fora do StoreProvider');
  return v;
}

export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
