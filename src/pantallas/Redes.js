import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Cargando, Mensaje, Quitar, Vacio } from '../components';
import { redes, perfiles } from '../api';

export default function Redes() {
  const [lista, setLista] = useState([]);
  const [usos, setUsos] = useState({});
  const [nueva, setNueva] = useState('');
  const [editando, setEditando] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargar = useCallback(async () => {
    try {
      const [todas, todosPerfiles] = await Promise.all([redes.listar(), perfiles.listar()]);
      const conteo = {};
      todosPerfiles.forEach((p) => {
        conteo[p.redSocialId] = (conteo[p.redSocialId] || 0) + 1;
      });
      setLista(todas);
      setUsos(conteo);
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function hacer(accion, mensaje) {
    setError('');
    setExito('');
    try {
      await accion();
      setExito(mensaje);
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  const crear = () =>
    hacer(async () => {
      await redes.crear(nueva.trim());
      setNueva('');
    }, 'Red social creada');

  const guardar = () =>
    hacer(async () => {
      await redes.actualizar(editando.id, editando.nombre.trim());
      setEditando(null);
    }, 'Nombre actualizado');

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>Redes sociales</Text>
      <Text style={estilos.subtitulo}>Catálogo de redes que se pueden asignar a cada persona.</Text>
      <Mensaje error={error} exito={exito} />

      <View style={estilos.editor}>
        <Campo etiqueta="Nueva red social" value={nueva} onChangeText={setNueva} placeholder="Instagram" autoCapitalize="words" />
        <Boton texto="Crear red social" alPulsar={crear} desactivado={!nueva.trim()} />
      </View>

      {cargando && <Cargando texto="Cargando redes..." />}
      {!cargando && !error && lista.length === 0 && <Vacio titulo="No hay redes todavía" texto="Crea la primera con el formulario de arriba." />}

      {lista.length > 0 && (
        <View style={estilos.bloque}>
          {lista.map((r, i) => (
            <View key={r.id} style={[estilos.item, i === lista.length - 1 && estilos.itemUltimo]}>
              {editando && editando.id === r.id ? (
                <View>
                  <Campo value={editando.nombre} onChangeText={(v) => setEditando({ ...editando, nombre: v })} autoCapitalize="words" />
                  <View style={estilos.fila}>
                    <TouchableOpacity onPress={() => setEditando(null)}>
                      <Text style={estilos.accion}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={guardar}>
                      <Text style={estilos.accion}>Guardar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={estilos.fila}>
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.nombre}>{r.nombre}</Text>
                    <Text style={estilos.detalle}>{usos[r.id] ? usos[r.id] + ' perfil(es) la usan' : 'Sin perfiles'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setEditando({ ...r })}>
                    <Text style={estilos.accion}>Editar</Text>
                  </TouchableOpacity>
                  <Quitar texto="Eliminar" alConfirmar={() => hacer(() => redes.eliminar(r.id), 'Red social eliminada')} />
                </View>
              )}
            </View>
          ))}
        </View>
      )}
      <Text style={[estilos.detalle, { textAlign: 'center' }]}>Una red con perfiles asignados no se puede eliminar.</Text>
    </ScrollView>
  );
}
