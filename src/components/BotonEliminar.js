import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { estilos } from '../estilos';
import Boton from './Boton';

export default function BotonEliminar({ texto, alConfirmar }) {
  const [seguro, setSeguro] = useState(false);
  if (!seguro) return <Boton texto={texto} tipo="peligroClaro" alPulsar={() => setSeguro(true)} />;
  return (
    <View>
      <Text style={[estilos.detalle, { marginBottom: 6 }]}>¿Seguro? No se puede deshacer.</Text>
      <Boton texto="Sí, eliminar" tipo="peligro" alPulsar={alConfirmar} />
      <Boton texto="Cancelar" tipo="claro" alPulsar={() => setSeguro(false)} />
    </View>
  );
}
