import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Mensaje } from '../componentes';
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
        <Text style={[estilos.tarjeta, estilos.nombre]}>
          {cuenta.nombre}
          {'\n'}
          <Text style={estilos.detalle}>{cuenta.correo}</Text>
        </Text>
      )}
      <Boton texto="Cerrar sesión" tipo="claro" alPulsar={alSalir} />
    </ScrollView>
  );
}
