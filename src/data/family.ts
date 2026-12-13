import type { LatLon } from './geo';

export function safeMessage(nome: string | undefined, pos: LatLon | null, hora: Date): string {
  const h = hora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const quem = nome ? `${nome} está bem` : 'Estou bem';
  const onde = pos ? ` Onde estou: https://maps.apple.com/?q=${pos.lat.toFixed(5)},${pos.lon.toFixed(5)}` : '';
  return `${quem} (${h}).${onde} Enviado pelo Clima Alerta.`;
}

export function helpMessage(nome: string | undefined, pos: LatLon | null): string {
  const quem = nome ? `${nome} precisa de ajuda.` : 'Preciso de ajuda.';
  const onde = pos ? ` Onde estou: https://maps.apple.com/?q=${pos.lat.toFixed(5)},${pos.lon.toFixed(5)}` : '';
  return `${quem}${onde} Se não conseguir falar comigo, ligue 193.`;
}

export function onlyDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

// Telefone brasileiro em formato internacional para o WhatsApp.
export function toWhatsApp(phone: string): string {
  const d = onlyDigits(phone);
  if (d.startsWith('55') && d.length >= 12) return d;
  return `55${d}`;
}

export function whatsappUrl(phone: string, text: string): string {
  return `https://wa.me/${toWhatsApp(phone)}?text=${encodeURIComponent(text)}`;
}

export function smsUrl(phones: string[], text: string): string {
  // iOS aceita vários números separados por vírgula com "sms:/open?addresses=".
  const list = phones.map(onlyDigits).join(',');
  return `sms:/open?addresses=${list}&body=${encodeURIComponent(text)}`;
}
