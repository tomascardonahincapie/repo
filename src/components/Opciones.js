import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';

export default function Opciones({ opciones, valor, alElegir }) {
  return (
    <View style={estilos.filaWrap}>
      {opciones.map((o) => (
        <TouchableOpacity key={o.valor} style={[estilos.chip, valor === o.valor && estilos.chipActivo]} onPress={() => alElegir(o.valor)}>
          <Text style={[estilos.chipTexto, valor === o.valor && estilos.chipTextoActivo]}>{o.texto}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
