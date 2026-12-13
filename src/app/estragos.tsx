import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { Alert, Image, Pressable, View } from 'react-native';
import { Back, Btn, Row, Screen, Txt } from '../components/ui';
import { call, currentPosition } from '../state/actions';
import { novoId, useStore } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const quando = (ms: number) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function Estragos() {
  const t = useTheme();
  const { state, dispatch } = useStore();

  const nova = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return Alert.alert('Sem câmera', 'Libere a câmera nos Ajustes do iPhone.');
    const r = await ImagePicker.launchCameraAsync({ quality: 0.6, base64: true });
    if (r.canceled) return;
    const pos = await currentPosition();
    const a = r.assets[0];
    // Guarda a foto numa pasta do app para não sumir.
    const dest = `${FileSystem.documentDirectory}estrago-${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: a.uri, to: dest }).catch(() => {});
    const salvar = (rotulo?: string) =>
      dispatch({ type: 'estrago+', p: { id: novoId(), uri: dest, rotulo: rotulo || 'Estrago', takenAt: Date.now(), lat: pos?.lat, lon: pos?.lon } });
    if (Alert.prompt) Alert.prompt('O que é?', 'Ex.: telhado, quarto, muro', (rotulo) => salvar(rotulo));
    else salvar();
  };

  const pdf = async () => {
    if (!state.estragos.length) return Alert.alert('Sem fotos', 'Tire pelo menos uma foto.');
    const imgs = await Promise.all(
      state.estragos.map(async (p) => {
        const b64 = await FileSystem.readAsStringAsync(p.uri, { encoding: FileSystem.EncodingType.Base64 }).catch(() => '');
        const onde = p.lat ? `${p.lat.toFixed(5)}, ${p.lon?.toFixed(5)}` : 'local não registrado';
        return `<div style="page-break-inside:avoid;margin-bottom:16px"><img src="data:image/jpeg;base64,${b64}" style="width:100%;max-height:420px;object-fit:cover;border-radius:8px"/><p><b>${p.rotulo}</b> · ${quando(p.takenAt)} · ${onde}</p></div>`;
      }),
    );
    const local = state.local ? `${state.local.bairro ? state.local.bairro + ', ' : ''}${state.local.nome} - PR` : '';
    const html = `<html><body style="font-family:-apple-system,Helvetica;padding:24px"><h1>Registro de estragos</h1><p>${state.meuNome || ''} ${local}</p><p>Gerado em ${quando(Date.now())} pelo app Clima Alerta.</p>${imgs.join('')}</body></html>`;
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  };

  return (
    <Screen>
      <Back label="Depois do temporal" />
      <View>
        <Txt v="title" accessibilityRole="header">Registrar estragos</Txt>
        <Txt color={t.muted}>Cada foto guarda data, hora e local.</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {state.estragos.map((p) => (
          <Pressable
            key={p.id}
            accessibilityLabel={`${p.rotulo}, ${quando(p.takenAt)}`}
            onLongPress={() => Alert.alert('Apagar foto?', p.rotulo, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Apagar', style: 'destructive', onPress: () => dispatch({ type: 'estrago-', id: p.id }) }])}
            style={{ width: '48%', height: 130, borderRadius: radius.md, overflow: 'hidden', backgroundColor: t.surfaceSoft }}>
            <Image source={{ uri: p.uri }} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 6, backgroundColor: 'rgba(15,23,42,0.65)' }}>
              <Txt v="small" color="#fff" style={{ fontSize: 11 }}>{p.rotulo} · {quando(p.takenAt)}</Txt>
            </View>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel="Nova foto" onPress={nova} style={{ width: '48%', height: 130, borderRadius: radius.md, borderWidth: 2, borderStyle: 'dashed', borderColor: t.primary, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: t.mode === 'dark' ? t.surface : '#EFF6FF' }}>
          <Ionicons name="camera" size={28} color={t.primary} />
          <Txt v="bodyStrong" color={t.primary}>Nova foto</Txt>
        </Pressable>
      </View>
      <Btn icon="document-text" label="Gerar relatório (PDF)" onPress={pdf} />
      <Row gap={10}>
        <Btn kind="outline" label="Pedir vistoria" onPress={() => call('199')} style={{ flex: 1 }} />
        <Btn kind="outline" label="Pegar lona" onPress={() => router.push('/ajuda')} style={{ flex: 1 }} />
      </Row>
      <Txt v="small" color={t.muted} style={{ textAlign: 'center' }}>As fotos ficam só no seu celular até você mandar.</Txt>
    </Screen>
  );
}
