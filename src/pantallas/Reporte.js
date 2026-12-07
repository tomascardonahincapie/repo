import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Mensaje } from '../components';
import { descargarReporte } from '../api';

const CONTENIDO = ['Nombre, apellido, edad y ciudad de cada persona activa', 'Sus teléfonos con tipo y estado', 'Sus perfiles en redes sociales', 'Fecha de generación y quién lo pidió'];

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
      setExito('Reporte generado. Revisa tus descargas.');
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Reporte PDF</Text>
      <Text style={estilos.subtitulo}>Lo genera el microservicio de reportes con los datos actuales.</Text>
      <View style={[estilos.tarjeta, { padding: 20 }]}>
        <View style={{ width: 56, height: 68, borderRadius: 10, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
          <Text style={{ color: '#dc2626', fontWeight: '800', fontSize: 15 }}>PDF</Text>
        </View>
        <Text style={[estilos.nombre, { marginBottom: 8 }]}>Qué incluye</Text>
        {CONTENIDO.map((c) => (
          <Text key={c} style={[estilos.detalle, { marginTop: 6 }]}>•  {c}</Text>
        ))}
        <View style={{ height: 16 }} />
        <Mensaje error={error} exito={exito} />
        <Boton texto="Descargar reporte" alPulsar={generar} cargando={cargando} />
        <Text style={[estilos.detalle, { textAlign: 'center' }]}>Si el servidor estaba dormido puede tardar cerca de un minuto.</Text>
      </View>
    </ScrollView>
  );
}
