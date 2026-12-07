import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, RefreshControl } from 'react-native';
import { estilos, color } from '../estilos';
import { Avatar, Boton, Campo, Cargando, Estadistica, Mensaje, Vacio } from '../components';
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
  const totalTelefonos = lista.reduce((suma, p) => suma + p.telefonos.length, 0);
  const totalPerfiles = lista.reduce((suma, p) => suma + p.perfiles.length, 0);

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} refreshControl={<RefreshControl refreshing={false} onRefresh={cargar} />}>
      <View style={estilos.encabezadoFila}>
        <View>
          <Text style={estilos.titulo}>Personas</Text>
          <Text style={[estilos.subtitulo, { marginBottom: 0 }]}>Directorio del personal</Text>
        </View>
        <TouchableOpacity onPress={cargar} disabled={cargando}>
          <Text style={estilos.accion}>{cargando ? 'Actualizando...' : 'Actualizar'}</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.estadisticas}>
        <Estadistica numero={lista.length} texto="Personas" tono={color.primario} />
        <Estadistica numero={totalTelefonos} texto="Teléfonos" tono="#0891b2" />
        <Estadistica numero={totalPerfiles} texto="Perfiles" tono="#db2777" />
      </View>

      <Mensaje error={error} />
      <Boton texto="+ Agregar persona" alPulsar={alNueva} />
      <Campo placeholder="Buscar por nombre o ciudad" value={busqueda} onChangeText={setBusqueda} />

      {cargando && lista.length === 0 && <Cargando texto="Cargando personas..." />}
      {!cargando && !error && lista.length === 0 && <Vacio titulo="Aún no hay personas" texto="Agrega la primera con el botón de arriba." />}
      {!cargando && lista.length > 0 && visibles.length === 0 && <Vacio titulo="Sin resultados" texto={'Nadie coincide con "' + busqueda + '".'} />}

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
