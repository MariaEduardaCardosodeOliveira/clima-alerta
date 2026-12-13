import React from 'react';
import { Back, Screen, Txt } from '../components/ui';
import { SevenDays } from '../components/SevenDays';

export default function Previsao() {
  return (
    <Screen>
      <Back label="Voltar" />
      <Txt v="title" accessibilityRole="header">Próximos 7 dias</Txt>
      <SevenDays />
    </Screen>
  );
}
