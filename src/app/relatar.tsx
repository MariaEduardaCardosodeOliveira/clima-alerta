import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Pressable, Share, TextInput, View } from 'react-native';
import { Back, Btn, Pill, Row, Screen, Txt } from '../components/ui';
import { currentPosition } from '../state/actions';
import { novoId, useStore } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const TIPOS = [
  { id: 'arvore', label: 'Árvore caída', icon: 'leaf' },
  { id: 'fio', label: 'Fio no chão', icon: 'flash' },
  { id: 'alagamento', label: 'Alagamento', icon: 'water' },
  { id: 'telhado', label: 'Telhado voou', icon: 'home' },
] as const;

export default function Relatar() {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const [tipo, setTipo] = useState<(typeof TIPOS)[number]['id']>('arvore');
  const [nota, setNota] = useState('');
  const [foto, setFoto] = useState<string | undefined>();

  const tirarFoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return Alert.alert('Sem câmera', 'Libere a câmera nos Ajustes do iPhone.');
    const r = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!r.canceled) setFoto(r.assets[0].uri);
  };

  const enviar = async () => {
    const pos = await currentPosition();
    const label = TIPOS.find((x) => x.id === tipo)!.label;
    dispatch({ type: 'relato+', r: { id: novoId(), tipo: label, nota, foto, lat: pos?.lat, lon: pos?.lon, criadoEm: Date.now() } });
    const onde = pos ? ` Local: https://maps.apple.com/?q=${pos.lat.toFixed(5)},${pos.lon.toFixed(5)}` : '';
    // Sem servidor ainda: o relato fica salvo no celular e pode ser mandado para a Defesa Civil ou o grupo do bairro.
    await Share.share({ message: `Relato (não confirmado): ${label}. ${nota}${onde}` });
    Alert.alert('Relato salvo', 'Se houver risco de choque ou alguém ferido, ligue 193.', [{ text: 'Ok', onPress: () => router.back() }]);
  };

  return (
    <Screen>
      <Back />
      <View>
        <Txt v="title" accessibilityRole="header">Relatar problema</Txt>
        <Txt color={t.muted}>Ajude seus vizinhos a evitar o perigo.</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {TIPOS.map((x) => {
          const on = tipo === x.id;
          return (
            <Pressable key={x.id} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setTipo(x.id)} style={{ width: '48%', backgroundColor: on ? t.primary : t.surface, borderRadius: radius.lg, padding: 14, gap: 6 }}>
              <Ionicons name={x.icon} size={24} color={on ? '#fff' : t.primary} />
              <Txt v="bodyStrong" color={on ? '#fff' : t.text}>{x.label}</Txt>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Adicionar foto" onPress={tirarFoto} style={{ height: 140, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: '#94A3B8', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: t.surfaceSoft }}>
        {foto ? <Image source={{ uri: foto }} style={{ width: '100%', height: '100%' }} /> : (
          <>
            <Ionicons name="camera" size={30} color={t.muted} />
            <Txt v="bodyStrong" color={t.muted}>Adicionar foto</Txt>
          </>
        )}
      </Pressable>
      <TextInput accessibilityLabel="Detalhes" placeholder="Detalhes (rua, ponto de referência)" placeholderTextColor={t.muted} value={nota} onChangeText={setNota} style={{ backgroundColor: t.surface, borderRadius: radius.md, padding: 14, minHeight: 50, fontSize: 16 * t.scale, color: t.text }} />
      <View style={{ backgroundColor: t.alert.amarelo.soft, borderRadius: radius.md, padding: 14, gap: 6 }}>
        <Pill label="NÃO CONFIRMADO" bg={t.alert.amarelo.bg} fg={t.alert.amarelo.fg} />
        <Txt v="small" color="#713F12">Seu relato aparece assim até a Defesa Civil ou vizinhos confirmarem.</Txt>
      </View>
      <Btn label="Enviar relato" icon="send" onPress={enviar} />
      <Row style={{ justifyContent: 'center' }} gap={6}>
        <Ionicons name="flash" size={14} color={t.danger} />
        <Txt v="small" color={t.muted}>Fio no chão? Fique longe e ligue 193.</Txt>
      </Row>
      {state.relatos.length ? <Txt v="small" color={t.muted}>Você já fez {state.relatos.length} relato(s).</Txt> : null}
    </Screen>
  );
}
