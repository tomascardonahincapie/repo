import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Mensaje } from '../componentes';
import { personas } from '../api';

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
      <Text style={estilos.titulo}>{persona ? 'Editar persona' : 'Nueva persona'}</Text>
      <Mensaje error={error} />
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} autoCapitalize="words" />
      <Campo etiqueta="Apellido" value={apellido} onChangeText={setApellido} autoCapitalize="words" />
      <Campo etiqueta="Fecha de nacimiento (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} placeholder="1998-05-23" keyboardType="numbers-and-punctuation" />
      <Campo etiqueta="Ciudad" value={ciudad} onChangeText={setCiudad} autoCapitalize="words" />
      <Boton texto="Guardar" alPulsar={guardar} cargando={cargando} />
      <TouchableOpacity onPress={alCancelar}>
        <Text style={estilos.enlace}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
