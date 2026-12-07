import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { estilos, color } from '../estilos';

export default function Boton({ texto, alPulsar, tipo, cargando, desactivado }) {
  const estiloBoton = [estilos.boton, tipo === 'claro' && estilos.botonClaro, tipo === 'peligro' && estilos.botonPeligro, (cargando || desactivado) && { opacity: 0.6 }];
  const estiloTexto = [estilos.botonTexto, tipo === 'claro' && estilos.botonClaroTexto];
  return (
    <TouchableOpacity style={estiloBoton} onPress={alPulsar} disabled={cargando || desactivado}>
      {cargando ? <ActivityIndicator color={tipo === 'claro' ? color.primario : '#fff'} /> : <Text style={estiloTexto}>{texto}</Text>}
    </TouchableOpacity>
  );
}
