import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { estilos, color } from '../estilos';

export default function Boton({ texto, alPulsar, tipo, cargando, desactivado }) {
  const estiloBoton = [
    estilos.boton,
    tipo === 'claro' && estilos.botonClaro,
    tipo === 'peligro' && estilos.botonPeligro,
    tipo === 'google' && estilos.botonGoogle,
    tipo === 'peligroClaro' && estilos.botonPeligroClaro,
    (cargando || desactivado) && { opacity: 0.6 }
  ];
  const estiloTexto = [estilos.botonTexto, tipo === 'claro' && estilos.botonClaroTexto, tipo === 'google' && estilos.botonGoogleTexto, tipo === 'peligroClaro' && estilos.botonPeligroClaroTexto];
  const colorCarga = tipo === 'claro' || tipo === 'google' ? color.primario : tipo === 'peligroClaro' ? color.error : '#fff';
  return (
    <TouchableOpacity style={estiloBoton} onPress={alPulsar} disabled={cargando || desactivado} activeOpacity={0.8}>
      {cargando ? <ActivityIndicator color={colorCarga} /> : <Text style={estiloTexto}>{tipo === 'google' ? <Text style={{ color: '#4285f4', fontWeight: '800' }}>G  </Text> : null}{texto}</Text>}
    </TouchableOpacity>
  );
}
