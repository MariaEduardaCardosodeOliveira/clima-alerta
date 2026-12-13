import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, Cap, Row, Txt } from '../components/ui';
import { WeatherIcon } from '../components/WeatherIcon';
import { CIDADES_PR, findCity } from '../data/cities';
import { currentPosition } from '../state/actions';
import { useStore, type Place } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export default function Onboarding() {
  const t = useTheme();
  const { dispatch } = useStore();
  const [cidade, setCidade] = useState('Apucarana');
  const [bairro, setBairro] = useState('');
  const [avisos, setAvisos] = useState(true);
  const [buscando, setBuscando] = useState(false);
  const [gps, setGps] = useState<{ lat: number; lon: number } | null>(null);

  const usarLocal = async () => {
    setBuscando(true);
    const p = await currentPosition();
    setBuscando(false);
    if (!p) return Alert.alert('Sem localização', 'Tudo bem. Escreva a cidade e o bairro.');
    setGps(p);
    try {
      const [r] = await Location.reverseGeocodeAsync({ latitude: p.lat, longitude: p.lon });
      if (r?.city || r?.subregion) setCidade(r.city ?? r.subregion ?? cidade);
      if (r?.district) setBairro(r.district);
    } catch {}
  };

  const comecar = async () => {
    const c = findCity(cidade) ?? CIDADES_PR[0];
    const local: Place = { nome: findCity(cidade) ? c.nome : cidade.trim() || c.nome, bairro: bairro.trim(), lat: gps?.lat ?? c.lat, lon: gps?.lon ?? c.lon, ibge: findCity(cidade)?.ibge, apelido: 'Casa' };
    if (avisos) await Notifications.requestPermissionsAsync().catch(() => null);
    dispatch({ type: 'set', patch: { local, avisos, onboarded: true } });
  };

  const input = { flex: 1, fontSize: 16 * t.scale, fontWeight: '600' as const, color: '#0F172A', minHeight: 48 };
  return (
    <LinearGradient colors={['#2F6FDB', '#1D5BD0']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center' }}>
            <WeatherIcon sky="tempestade" size={170} />
          </View>
          <Txt v="title" color="#fff" style={{ textAlign: 'center' }} accessibilityRole="header">
            Fique pronto para o próximo temporal
          </Txt>
          <Txt color="#fff" style={{ textAlign: 'center' }}>Sem cadastro e sem senha. Leva 20 segundos.</Txt>
          <Card style={{ gap: 10 }}>
            <Cap>1. Onde você mora</Cap>
            <Row style={{ borderWidth: 2, borderColor: t.primary, borderRadius: radius.md, paddingHorizontal: 12 }} gap={8}>
              <Ionicons name="business" size={18} color={t.primary} />
              <TextInput accessibilityLabel="Cidade" value={cidade} onChangeText={setCidade} placeholder="Cidade" style={input} />
            </Row>
            <Row style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: radius.md, paddingHorizontal: 12 }} gap={8}>
              <Ionicons name="location" size={18} color={t.primary} />
              <TextInput accessibilityLabel="Bairro" value={bairro} onChangeText={setBairro} placeholder="Bairro (opcional)" placeholderTextColor="#64748B" style={input} />
            </Row>
            <Pressable accessibilityRole="button" onPress={usarLocal} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {buscando ? <ActivityIndicator color={t.primary} /> : <Ionicons name="navigate" size={16} color={t.primaryStrong} />}
              <Txt v="bodyStrong" color={t.primaryStrong} style={{ fontSize: 15 }}>
                {gps ? 'Localização encontrada' : 'Usar minha localização'}
              </Txt>
            </Pressable>
          </Card>
          <Card>
            <Cap>2. Avisos</Cap>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong" color="#0F172A">Avisar sobre o meu bairro</Txt>
                <Txt v="small" color="#475569">Só quando houver risco.</Txt>
              </View>
              <Switch accessibilityLabel="Avisar sobre o meu bairro" value={avisos} onValueChange={setAvisos} trackColor={{ true: t.primary }} />
            </Row>
          </Card>
          <Btn kind="white" label="Começar" onPress={comecar} big />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
