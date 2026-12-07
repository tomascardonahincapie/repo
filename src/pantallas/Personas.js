import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, RefreshControl } from 'react-native';
import { estilos } from '../estilos';
import { Avatar, Boton, Campo, Mensaje } from '../components';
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
      <Text style={estilos.subtitulo}>{lista.length} registradas</Text>
      <Mensaje error={error} />
      <Boton texto="Agregar persona" alPulsar={alNueva} />
      <Campo placeholder="Buscar por nombre o ciudad" value={busqueda} onChangeText={setBusqueda} />
      {!cargando && visibles.length === 0 && !error && <Text style={estilos.detalle}>No hay personas para mostrar.</Text>}
      {visibles.map((p) => (
        <TouchableOpacity key={p.id} style={[estilos.tarjeta, { flexDirection: 'row', alignItems: 'center' }]} onPress={() => alAbrir(p)} activeOpacity={0.8}>
          <Avatar nombre={p.nombre} apellido={p.apellido} id={p.id} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nombre}>{p.nombre} {p.apellido}</Text>
            <Text style={estilos.detalle}>{p.ciudad} · {p.telefonos.length} tel. · {p.perfiles.length} redes</Text>
          </View>
          <View style={estilos.insignia}>
            <Text style={estilos.insigniaTexto}>{p.edad} años</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
