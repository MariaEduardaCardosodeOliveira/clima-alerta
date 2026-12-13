import type { LatLon } from './geo';

export function safeMessage(nome: string | undefined, pos: LatLon | null, hora: Date): string {
  const h = hora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const quem = nome ? `${nome} está bem` : 'Estou bem';
  const onde = pos ? ` Onde estou: https://maps.apple.com/?q=${pos.lat.toFixed(5)},${pos.lon.toFixed(5)}` : '';
  return `${quem} (${h}).${onde} Enviado pelo Clima Alerta.`;
}

// Mensagens prontas da tela Família. A pessoa escolhe uma ou escreve a sua.
export const MENSAGENS_PRONTAS: { id: string; texto: string }[] = [
  { id: 'bem', texto: 'Estou bem e em segurança.' },
  { id: 'sem-luz', texto: 'Estou bem, mas estou sem luz e com pouca bateria. Respondo quando der.' },
  { id: 'estragos', texto: 'Estou bem. A casa teve estragos, mas ninguém se machucou.' },
  { id: 'sai', texto: 'Estou bem. Saí de casa e estou num lugar seguro.' },
];

export function linkLocal(pos: LatLon): string {
  return `https://maps.apple.com/?q=${pos.lat.toFixed(5)},${pos.lon.toFixed(5)}`;
}

// Junta o texto escolhido com o horário e, se a pessoa quiser, a localização.
export function composeMessage(texto: string, pos: LatLon | null, hora: Date): string {
  const h = hora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const base = texto.trim().replace(/[.!]?$/, '');
  const onde = pos ? ` Onde estou: ${linkLocal(pos)}` : '';
  return `${base} (${h}).${onde}`;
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

// Sem número: o WhatsApp abre e a pessoa escolhe a conversa.
export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function smsUrl(phones: string[], text: string): string {
  // Sem contatos: abre o SMS só com o texto, a pessoa escolhe para quem.
  if (!phones.length) return `sms:&body=${encodeURIComponent(text)}`;
  // iOS aceita vários números separados por vírgula com "sms:/open?addresses=".
  const list = phones.map(onlyDigits).join(',');
  return `sms:/open?addresses=${list}&body=${encodeURIComponent(text)}`;
}
