import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, RefreshControl } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Mensaje } from '../componentes';
import { personas } from '../api';

export default function Personas({ alAbrir, alNueva }) {
  const [lista, setLista] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    setCargando(true);
    try {
      setLista(await personas.completo());
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const texto = busqueda.trim().toLowerCase();
  const visibles = lista.filter((p) => (p.nombre + ' ' + p.apellido + ' ' + p.ciudad).toLowerCase().includes(texto));

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}>
      <Text style={estilos.titulo}>Personas</Text>
      <Text style={estilos.subtitulo}>{lista.length} registradas. Desliza hacia abajo para actualizar.</Text>
      <Mensaje error={error} />
      <Boton texto="Agregar persona" alPulsar={alNueva} />
      <Campo placeholder="Buscar por nombre o ciudad" value={busqueda} onChangeText={setBusqueda} />
      {!cargando && visibles.length === 0 && !error && <Text style={estilos.detalle}>No hay personas para mostrar.</Text>}
      {visibles.map((p) => (
        <TouchableOpacity key={p.id} style={estilos.tarjeta} onPress={() => alAbrir(p)}>
          <View style={estilos.fila}>
            <Text style={estilos.nombre}>{p.nombre} {p.apellido}</Text>
            <Text style={estilos.detalle}>{p.edad} años</Text>
          </View>
          <Text style={estilos.detalle}>{p.ciudad}</Text>
          <Text style={estilos.detalle}>{p.telefonos.length} teléfono(s) · {p.perfiles.length} perfil(es)</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
