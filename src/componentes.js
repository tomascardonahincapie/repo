import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { estilos, color } from './estilos';

export function Boton({ texto, alPulsar, tipo, cargando, desactivado }) {
  const estiloBoton = [estilos.boton, tipo === 'claro' && estilos.botonClaro, tipo === 'peligro' && estilos.botonPeligro, (cargando || desactivado) && { opacity: 0.6 }];
  const estiloTexto = [estilos.botonTexto, tipo === 'claro' && estilos.botonClaroTexto];
  return (
    <TouchableOpacity style={estiloBoton} onPress={alPulsar} disabled={cargando || desactivado}>
      {cargando ? <ActivityIndicator color={tipo === 'claro' ? color.primario : '#fff'} /> : <Text style={estiloTexto}>{texto}</Text>}
    </TouchableOpacity>
  );
}

export function Campo({ etiqueta, ...resto }) {
  return (
    <View>
      {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
      <TextInput style={estilos.campo} placeholderTextColor="#9aa7a1" autoCapitalize="none" {...resto} />
    </View>
  );
}

export function Opciones({ opciones, valor, alElegir }) {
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

export function Mensaje({ error, exito }) {
  if (error) return <Text style={estilos.mensajeError}>{error}</Text>;
  if (exito) return <Text style={estilos.mensajeExito}>{exito}</Text>;
  return null;
}

export function BotonEliminar({ texto, alConfirmar }) {
  const [seguro, setSeguro] = useState(false);
  if (!seguro) return <Boton texto={texto} tipo="claro" alPulsar={() => setSeguro(true)} />;
  return (
    <View>
      <Text style={[estilos.detalle, { marginBottom: 6 }]}>¿Seguro? No se puede deshacer.</Text>
      <Boton texto="Sí, eliminar" tipo="peligro" alPulsar={alConfirmar} />
      <Boton texto="Cancelar" tipo="claro" alPulsar={() => setSeguro(false)} />
    </View>
  );
}
