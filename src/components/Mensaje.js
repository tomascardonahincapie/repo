import React from 'react';
import { Text } from 'react-native';
import { estilos } from '../estilos';

export default function Mensaje({ error, exito }) {
  if (error) return <Text style={estilos.mensajeError}>{error}</Text>;
  if (exito) return <Text style={estilos.mensajeExito}>{exito}</Text>;
  return null;
}
