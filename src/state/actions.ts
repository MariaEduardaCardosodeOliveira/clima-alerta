import * as Location from 'expo-location';
import { router } from 'expo-router';
import { Alert, Linking, Share } from 'react-native';
import { helpMessage, safeMessage, smsUrl } from '../data/family';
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

// "Estou bem": SMS para todos (funciona sem internet) ou WhatsApp pela folha de compartilhar.
export function sendSafe(state: State, onSent: (at: number) => void) {
  const go = async (via: 'sms' | 'whatsapp') => {
    const pos = await currentPosition();
    const msg = safeMessage(state.meuNome || undefined, pos, new Date());
    if (via === 'sms') {
      const phones = state.contatos.map((c) => c.telefone);
      await Linking.openURL(smsUrl(phones, msg)).catch(() => Share.share({ message: msg }));
    } else {
      await Share.share({ message: msg });
    }
    const at = Date.now();
    onSent(at);
    router.push('/estou-bem');
  };
  if (!state.contatos.length) {
    Alert.alert('Ninguém na lista ainda', 'Adicione as pessoas da família na aba Família. Quer mandar mesmo assim pelo WhatsApp?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'WhatsApp', onPress: () => go('whatsapp') },
    ]);
    return;
  }
  Alert.alert('Avisar que está bem', 'Por onde quer mandar?', [
    { text: 'SMS (funciona sem internet)', onPress: () => go('sms') },
    { text: 'WhatsApp', onPress: () => go('whatsapp') },
    { text: 'Cancelar', style: 'cancel' },
  ]);
}

export async function askHelp(state: State) {
  const pos = await currentPosition();
  const msg = helpMessage(state.meuNome || undefined, pos);
  const phones = state.contatos.map((c) => c.telefone);
  if (phones.length) await Linking.openURL(smsUrl(phones, msg)).catch(() => Share.share({ message: msg }));
  else await Share.share({ message: msg });
}
