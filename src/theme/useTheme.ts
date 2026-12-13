import { useColorScheme } from 'react-native';
import { useStore } from '../state/store';
import { dark, light, type Theme } from './tokens';

export function useTheme(): Theme & { scale: number } {
  const { state } = useStore();
  const sys = useColorScheme();
  const isDark = state.tema === 'escuro' || (state.tema === 'sistema' && sys === 'dark');
  return { ...(isDark ? dark : light), scale: state.escalaTexto };
}
