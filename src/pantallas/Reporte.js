import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Mensaje } from '../componentes';
import { descargarReporte } from '../api';

export default function Reporte() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  async function generar() {
    setError('');
    setExito('');
    setCargando(true);
    try {
      await descargarReporte();
      setExito('Reporte generado.');
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Reporte</Text>
      <Text style={estilos.subtitulo}>PDF con todas las personas activas, sus teléfonos y redes sociales. Si el servidor estaba dormido puede tardar cerca de un minuto.</Text>
      <Mensaje error={error} exito={exito} />
      <Boton texto="Generar reporte PDF" alPulsar={generar} cargando={cargando} />
    </ScrollView>
  );
}
