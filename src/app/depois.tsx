import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { Back, Btn, Cap, IconCircle, Screen, Txt, type IconName } from '../components/ui';
import { call } from '../state/actions';
import { useStore } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export default function Depois() {
  const t = useTheme();
  const { state } = useStore();
  const passos: { n: string; titulo: string; sub: string; icon: IconName; cor: string; bg: string; go: () => void }[] = [
    { n: '1', titulo: 'Família', sub: state.ultimoEstouBem ? 'Aviso já enviado' : 'Avise que está bem', icon: 'people', cor: '#15803D', bg: '#DCFCE7', go: () => router.push('/familia') },
    { n: '2', titulo: 'Fotografe', sub: 'Antes de mexer em nada', icon: 'camera', cor: '#1D4ED8', bg: '#DBEAFE', go: () => router.push('/estragos') },
    { n: '3', titulo: 'Peça vistoria', sub: 'Ligue 199', icon: 'clipboard', cor: '#9A3412', bg: '#FFEDD5', go: () => call('199') },
    { n: '4', titulo: 'Lona e telha', sub: 'Veja os pontos', icon: 'home', cor: '#C2410C', bg: '#FFEDD5', go: () => router.push('/ajuda') },
    { n: '5', titulo: 'Perigo na rua', sub: 'Relate árvore ou fio', icon: 'megaphone', cor: '#6D28D9', bg: '#EDE9FE', go: () => router.push('/relatar') },
    { n: '6', titulo: 'Auxílios', sub: 'Ex.: FGTS por calamidade', icon: 'cash', cor: '#0F766E', bg: '#CCFBF1', go: () => router.push('/depois') },
  ];
  return (
    <Screen>
      <Back />
      <Cap color={t.mode === 'dark' ? '#FDE68A' : '#9A3412'}>O temporal passou</Cap>
      <Txt v="title" accessibilityRole="header">E agora? Faça nesta ordem</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {passos.map((p) => (
          <Pressable key={p.n} accessibilityRole="button" accessibilityLabel={`${p.n}. ${p.titulo}. ${p.sub}`} onPress={p.go} style={{ width: '48%', backgroundColor: t.surface, borderRadius: radius.lg, padding: 14, gap: 6 }}>
            <IconCircle name={p.icon} color={p.cor} bg={p.bg} />
            <Txt v="bodyStrong">{p.n}. {p.titulo}</Txt>
            <Txt v="small" color={t.muted}>{p.sub}</Txt>
          </Pressable>
        ))}
      </View>
      <Txt v="small" color={t.muted}>Auxílios mudam a cada caso. Quando a cidade decreta situação de emergência, pode haver saque do FGTS por calamidade. Confirme na Caixa e na prefeitura.</Txt>
      <Btn icon="camera" label="Fotografar estragos" onPress={() => router.push('/estragos')} />
    </Screen>
  );
}
