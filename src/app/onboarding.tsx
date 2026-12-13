import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, Cap, Row, Txt } from '../components/ui';
import { WeatherIcon } from '../components/WeatherIcon';
import type { Sky } from '../data/weatherCodes';
import { CIDADES_PR, findCity } from '../data/cities';
import { currentPosition } from '../state/actions';
import { useStore, type Place } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';


type Slide = { sky?: Sky; icon?: React.ComponentProps<typeof Ionicons>['name']; titulo: string; texto: string };
const SLIDES: Slide[] = [
  { sky: 'tempestade', titulo: 'Alerta oficial do seu bairro', texto: 'Quando a Defesa Civil ou o INMET avisarem de temporal onde você mora, o app mostra o aviso e diz o que fazer na hora, passo a passo.' },
  { sky: 'sol-nuvem', titulo: 'O clima de todo dia', texto: 'Na aba Clima tem a previsão hora a hora e dos próximos 7 dias. O botão azul do meio abre o mapa com chuva, vento e calor chegando.' },
  { icon: 'checkmark-circle', titulo: 'Avise a família em 1 toque', texto: 'Na aba Família, o botão "Estou bem" manda um SMS com sua localização. Funciona mesmo sem internet. Também dá para mandar pelo WhatsApp.' },
  { icon: 'briefcase', titulo: 'Kit e depois do temporal', texto: 'Monte seu kit de emergência com exemplos do que comprar. Se algo acontecer, veja onde pegar lona, fotografe os estragos e peça ajuda.' },
];

export default function Onboarding() {
  const t = useTheme();
  const { dispatch } = useStore();
  const [cidade, setCidade] = useState('Apucarana');
  const [bairro, setBairro] = useState('');
  const [avisos, setAvisos] = useState(true);
  const [buscando, setBuscando] = useState(false);
  const [gps, setGps] = useState<{ lat: number; lon: number } | null>(null);
  const [pagina, setPagina] = useState(0);
  const { width } = useWindowDimensions();
  const pager = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const irPara = (i: number) => {
    setPagina(i);
    pager.current?.scrollTo({ x: i * width, animated: true });
  };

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
  if (pagina < SLIDES.length) {
    const ultimo = pagina === SLIDES.length - 1;
    return (
      <LinearGradient colors={['#2F6FDB', '#1D5BD0']} style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <Row style={{ justifyContent: 'flex-end', paddingHorizontal: 20 }}>
            <Pressable accessibilityRole="button" onPress={() => setPagina(SLIDES.length)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
              <Txt v="bodyStrong" color="#DCE8FF">Pular</Txt>
            </Pressable>
          </Row>
          <ScrollView
            ref={pager}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: pagina * width, y: 0 }}
            onMomentumScrollEnd={(e) => setPagina(Math.round(e.nativeEvent.contentOffset.x / width))}
            style={{ flex: 1 }}>
            {SLIDES.map((sl) => (
              <View key={sl.titulo} style={{ width, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
                {sl.sky ? (
                  <WeatherIcon sky={sl.sky} size={190} />
                ) : (
                  <View style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={sl.icon} size={92} color="#fff" />
                  </View>
                )}
                <Txt v="title" color="#fff" style={{ textAlign: 'center' }} accessibilityRole="header">
                  {sl.titulo}
                </Txt>
                <Txt color="#DCE8FF" style={{ textAlign: 'center', fontSize: 17 * t.scale, lineHeight: 25 * t.scale }}>
                  {sl.texto}
                </Txt>
              </View>
            ))}
          </ScrollView>
          <View style={{ padding: 20, gap: 18 }}>
            <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessible accessibilityLabel={`Tela ${pagina + 1} de ${SLIDES.length}`}>
              {SLIDES.map((_, i) => (
                <View key={i} style={{ width: i === pagina ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === pagina ? '#fff' : 'rgba(255,255,255,0.4)' }} />
              ))}
            </View>
            <Btn kind="white" big label={ultimo ? 'Vamos começar' : 'Próximo'} onPress={() => (ultimo ? setPagina(SLIDES.length) : irPara(pagina + 1))} />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#2F6FDB', '#1D5BD0']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={() => setPagina(0)} style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
            <Txt v="bodyStrong" color="#fff">Ver a apresentação</Txt>
          </Pressable>
          <Txt v="title" color="#fff" accessibilityRole="header">
            Onde você mora?
          </Txt>
          <Txt color="#DCE8FF">Assim os avisos e a previsão são do seu bairro.</Txt>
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
