import React from 'react';
import { Text, View } from 'react-native';
import { estilos, avatares } from '../estilos';

export default function Avatar({ nombre, apellido, id }) {
  const iniciales = (nombre[0] || '') + (apellido[0] || '');
  return (
    <View style={[estilos.avatar, { backgroundColor: avatares[id % avatares.length] }]}>
      <Text style={estilos.avatarTexto}>{iniciales.toUpperCase()}</Text>
    </View>
  );
}
