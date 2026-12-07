import React from 'react';
import { Text, View } from 'react-native';
import { estilos } from '../estilos';

export default function Vacio({ titulo, texto }) {
  return (
    <View style={estilos.vacio}>
      <Text style={estilos.vacioTitulo}>{titulo}</Text>
      {texto ? <Text style={estilos.vacioTexto}>{texto}</Text> : null}
    </View>
  );
}
