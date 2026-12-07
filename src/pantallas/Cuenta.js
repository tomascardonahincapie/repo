import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { estilos } from '../estilos';
import { Avatar, Boton, Mensaje } from '../components';
import { auth } from '../api';

export default function Cuenta({ alSalir }) {
  const [cuenta, setCuenta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    auth.perfil().then(setCuenta).catch((e) => setError(e.message));
  }, []);

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Mi cuenta</Text>
      <Mensaje error={error} />
      {cuenta && (
        <View style={[estilos.tarjeta, { flexDirection: 'row', alignItems: 'center' }]}>
          <Avatar nombre={cuenta.nombre || '?'} apellido="" id={cuenta.id} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nombre}>{cuenta.nombre}</Text>
            <Text style={estilos.detalle}>{cuenta.correo}</Text>
          </View>
        </View>
      )}
      <Boton texto="Cerrar sesión" tipo="claro" alPulsar={alSalir} />
    </ScrollView>
  );
}
