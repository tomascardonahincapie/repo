import React from 'react';
import { Text, View } from 'react-native';
import { estilos } from '../estilos';

export default function Estadistica({ numero, texto, tono }) {
  return (
    <View style={estilos.estadistica}>
      <Text style={[estilos.estadisticaNumero, { color: tono }]}>{numero}</Text>
      <Text style={estilos.estadisticaTexto}>{texto}</Text>
    </View>
  );
}
