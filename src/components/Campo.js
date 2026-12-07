import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { estilos } from '../estilos';

export default function Campo({ etiqueta, ...resto }) {
  return (
    <View>
      {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
      <TextInput style={estilos.campo} placeholderTextColor="#9aa7a1" autoCapitalize="none" {...resto} />
    </View>
  );
}
