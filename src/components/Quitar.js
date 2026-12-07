import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';

export default function Quitar({ alConfirmar, texto = 'Quitar' }) {
  const [seguro, setSeguro] = useState(false);
  if (!seguro) {
    return (
      <TouchableOpacity onPress={() => setSeguro(true)}>
        <Text style={estilos.accionPeligro}>{texto}</Text>
      </TouchableOpacity>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={[estilos.detalle, { marginTop: 0, marginRight: 4 }]}>¿Seguro?</Text>
      <TouchableOpacity onPress={() => { setSeguro(false); alConfirmar(); }}>
        <Text style={[estilos.accionPeligro, { paddingHorizontal: 14, paddingVertical: 8 }]}>Sí</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setSeguro(false)}>
        <Text style={[estilos.accion, { paddingHorizontal: 14, paddingVertical: 8, marginLeft: 4 }]}>No</Text>
      </TouchableOpacity>
    </View>
  );
}
