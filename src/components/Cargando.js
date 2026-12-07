import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { estilos, color } from '../estilos';

export default function Cargando({ texto = 'Cargando...' }) {
  const [lento, setLento] = useState(false);
  useEffect(() => {
    const espera = setTimeout(() => setLento(true), 4000);
    return () => clearTimeout(espera);
  }, []);
  return (
    <View style={estilos.vacio}>
      <ActivityIndicator color={color.primario} size="large" />
      <Text style={estilos.vacioTitulo}>{texto}</Text>
      {lento && <Text style={estilos.vacioTexto}>El servidor gratuito estaba dormido y está despertando. Puede tardar hasta un minuto.</Text>}
    </View>
  );
}
