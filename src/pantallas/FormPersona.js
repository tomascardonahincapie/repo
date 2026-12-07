import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Mensaje } from '../components';
import { personas } from '../api';

function formatearFecha(texto) {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  if (numeros.length <= 4) return numeros;
  if (numeros.length <= 6) return numeros.slice(0, 4) + '-' + numeros.slice(4);
  return numeros.slice(0, 4) + '-' + numeros.slice(4, 6) + '-' + numeros.slice(6);
}

export default function FormPersona({ persona, alGuardar, alCancelar }) {
  const [nombre, setNombre] = useState(persona ? persona.nombre : '');
  const [apellido, setApellido] = useState(persona ? persona.apellido : '');
  const [fecha, setFecha] = useState(persona ? persona.fechaNacimiento.slice(0, 10) : '');
  const [ciudad, setCiudad] = useState(persona ? persona.ciudad : '');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function guardar() {
    setError('');
    setCargando(true);
    const datos = { nombre: nombre.trim(), apellido: apellido.trim(), fechaNacimiento: fecha.trim(), ciudad: ciudad.trim() };
    try {
      if (persona) await personas.actualizar(persona.id, datos);
      else await personas.crear(datos);
      alGuardar();
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={alCancelar}>
        <Text style={[estilos.enlace, { textAlign: 'left' }]}>‹ Volver</Text>
      </TouchableOpacity>
      <Text style={estilos.titulo}>{persona ? 'Editar persona' : 'Nueva persona'}</Text>
      <Text style={estilos.subtitulo}>{persona ? 'Cambia los datos y guarda.' : 'Completa los cuatro campos. La edad se calcula sola.'}</Text>
      <View style={[estilos.tarjeta, { padding: 18 }]}>
        <Mensaje error={error} />
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} autoCapitalize="words" placeholder="Ana" />
        <Campo etiqueta="Apellido" value={apellido} onChangeText={setApellido} autoCapitalize="words" placeholder="Gómez" />
        <Campo etiqueta="Fecha de nacimiento" value={fecha} onChangeText={(t) => setFecha(formatearFecha(t))} placeholder="AAAA-MM-DD" keyboardType="number-pad" maxLength={10} />
        <Campo etiqueta="Ciudad" value={ciudad} onChangeText={setCiudad} autoCapitalize="words" placeholder="Medellín" />
        <Boton texto={persona ? 'Guardar cambios' : 'Crear persona'} alPulsar={guardar} cargando={cargando} />
      </View>
    </ScrollView>
  );
}
