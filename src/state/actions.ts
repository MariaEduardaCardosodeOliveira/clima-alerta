import * as Location from 'expo-location';
import { router } from 'expo-router';
import { Alert, Linking, Share } from 'react-native';
import { composeMessage, helpMessage, MENSAGENS_PRONTAS, smsUrl, whatsappShareUrl } from '../data/family';
import type { LatLon } from '../data/geo';
import type { State } from './store';

export async function currentPosition(): Promise<LatLon | null> {
  try {
    const perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted) {
      const req = await Location.requestForegroundPermissionsAsync();
      if (!req.granted) return null;
    }
    const last = await Location.getLastKnownPositionAsync();
    const pos = last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return { lat: pos.coords.latitude, lon: pos.coords.longitude };
  } catch {
    return null;
  }
}

export function call(numero: string) {
  Linking.openURL(`tel:${numero}`).catch(() => Alert.alert('Não deu para ligar', `Disque ${numero} no telefone.`));
}

export function openMaps(busca: string) {
  Linking.openURL(`https://maps.apple.com/?q=${encodeURIComponent(busca)}`).catch(() => {});
}

// "Estou bem": SMS é o principal (funciona sem internet, sem WhatsApp e com sinal fraco).
// O app não guarda contatos: o SMS ou o WhatsApp abre e a pessoa escolhe quem recebe.
export type Via = 'sms' | 'whatsapp';
export type SafeOpts = { texto?: string; local?: boolean };
export async function sendSafe(state: State, onSent: (at: number) => void, via?: Via, opts: SafeOpts = {}) {
  if (!via) {
    Alert.alert('Avisar que está bem', 'Por onde quer mandar?', [
      { text: 'SMS (funciona sem internet)', onPress: () => sendSafe(state, onSent, 'sms', opts) },
      { text: 'WhatsApp', onPress: () => sendSafe(state, onSent, 'whatsapp', opts) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
    return;
  }
  const pronta = MENSAGENS_PRONTAS.find((m) => m.id === state.mensagem.id)?.texto;
  const texto = opts.texto ?? (state.mensagem.id === 'custom' && state.mensagem.texto.trim() ? state.mensagem.texto : pronta) ?? MENSAGENS_PRONTAS[0].texto;
  const comLocal = opts.local ?? state.mensagem.local;
  const pos = comLocal ? await currentPosition() : null;
  const msg = composeMessage(texto, pos, new Date());
  if (via === 'sms') {
    await Linking.openURL(smsUrl([], msg)).catch(() => Share.share({ message: msg }));
  } else {
    await Linking.openURL(whatsappShareUrl(msg)).catch(() => Share.share({ message: msg }));
  }
  const at = Date.now();
  onSent(at);
  router.push('/estou-bem');
}

export async function askHelp(state: State) {
  const pos = await currentPosition();
  const msg = helpMessage(state.meuNome || undefined, pos);
  await Linking.openURL(smsUrl([], msg)).catch(() => Share.share({ message: msg }));
}
