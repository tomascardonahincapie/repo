import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { estilos, color } from '../estilos';
import { Avatar, Boton, Mensaje } from '../components';
import { auth, estadoServicios } from '../api';

export default function Cuenta({ alSalir }) {
  const [cuenta, setCuenta] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [revisando, setRevisando] = useState(false);
  const [error, setError] = useState('');

  const revisar = useCallback(async () => {
    setRevisando(true);
    setServicios(await estadoServicios());
    setRevisando(false);
  }, []);

  useEffect(() => {
    auth.perfil().then(setCuenta).catch((e) => setError(e.message));
    revisar();
  }, [revisar]);

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Mi cuenta</Text>
      <Text style={estilos.subtitulo}>Sesión iniciada con un token JWT.</Text>
      <Mensaje error={error} />
      {cuenta && (
        <View style={[estilos.tarjeta, { flexDirection: 'row', alignItems: 'center' }]}>
          <Avatar nombre={cuenta.nombre || '?'} apellido="" id={cuenta.id} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nombre}>{cuenta.nombre}</Text>
            <Text style={estilos.detalle}>{cuenta.correo}</Text>
          </View>
          <Text style={[estilos.etiquetaEstado, cuenta.verificada ? estilos.activo : estilos.inactivo]}>{cuenta.verificada ? 'Verificada' : 'Sin verificar'}</Text>
        </View>
      )}

      <View style={[estilos.fila, { marginTop: 24, marginBottom: 10 }]}>
        <Text style={[estilos.seccion, { marginTop: 0, marginBottom: 0 }]}>Estado de los servicios</Text>
        <TouchableOpacity onPress={revisar} disabled={revisando}>
          <Text style={estilos.accion}>{revisando ? 'Revisando...' : 'Revisar'}</Text>
        </TouchableOpacity>
      </View>
      <View style={estilos.bloque}>
        {servicios.length === 0 && <Text style={[estilos.detalle, { paddingVertical: 14 }]}>Revisando...</Text>}
        {servicios.map((s, i) => (
          <View key={s.nombre} style={[estilos.item, estilos.fila, i === servicios.length - 1 && estilos.itemUltimo]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={[estilos.punto, { backgroundColor: s.activo ? color.exito : color.error }]} />
              <Text style={[estilos.nombre, { fontSize: 15 }]}>{s.nombre}</Text>
            </View>
            <Text style={estilos.detalle}>{s.activo ? 'Activo · ' + s.ms + ' ms' : 'Sin respuesta'}</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 12 }} />
      <Boton texto="Cerrar sesión" tipo="claro" alPulsar={alSalir} />
    </ScrollView>
  );
}
