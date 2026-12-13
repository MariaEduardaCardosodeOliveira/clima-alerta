// Design system único do Clima Alerta.
// Base: a referência azul da tela Início. Um azul principal, uma cor por nível de alerta,
// cantos bem arredondados e fonte do sistema (SF Pro no iPhone).

export type AlertLevel = 'amarelo' | 'laranja' | 'vermelho';

export const radius = { sm: 12, md: 18, lg: 26, xl: 32, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const type = {
  hero: { fontSize: 132, fontWeight: '200' as const, letterSpacing: -6 },
  title: { fontSize: 30, fontWeight: '800' as const },
  h2: { fontSize: 20, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyStrong: { fontSize: 16, fontWeight: '700' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
  cap: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 1 },
};

const shared = {
  primary: '#2563EB',
  primaryStrong: '#1D4ED8',
  onPrimary: '#FFFFFF',
  success: '#15803D',
  successSoft: '#DCFCE7',
  onSuccessSoft: '#14532D',
  danger: '#B91C1C',
  alert: {
    amarelo: { bg: '#FACC15', fg: '#1C1500', soft: '#FEF9C3' },
    laranja: { bg: '#F97316', fg: '#1C0A00', soft: '#FFEDD5' },
    vermelho: { bg: '#DC2626', fg: '#FFFFFF', soft: '#FEE2E2' },
  } as Record<AlertLevel, { bg: string; fg: string; soft: string }>,
};

export const light = {
  ...shared,
  mode: 'light' as const,
  bg: '#EEF4FC',
  surface: '#FFFFFF',
  surfaceSoft: '#F1F5FB',
  text: '#0F172A',
  muted: '#475569',
  border: '#E2E8F0',
  sky: ['#2F6FDB', '#1D5BD0'] as const,
  onSky: '#FFFFFF',
  alertScreen: '#0B1026',
  shadow: 'rgba(30,64,175,0.12)',
};

export const dark = {
  ...shared,
  mode: 'dark' as const,
  primary: '#3B82F6',
  bg: '#0B1026',
  surface: '#161E3A',
  surfaceSoft: '#1E2747',
  text: '#FFFFFF',
  muted: '#AAB4D4',
  border: '#232C4E',
  sky: ['#16224A', '#0B1026'] as const,
  onSky: '#FFFFFF',
  alertScreen: '#0B1026',
  shadow: 'rgba(0,0,0,0.4)',
};

export type Theme = typeof light | typeof dark;
