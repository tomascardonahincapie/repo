import React, { useCallback, useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';
import { Avatar, Boton, BotonEliminar, Campo, Cargando, Mensaje, Opciones, Quitar } from '../components';
import { personas, telefonos, redes, perfiles } from '../api';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'].map((t) => ({ valor: t, texto: t }));
const ESTADOS = [{ valor: true, texto: 'Activo' }, { valor: false, texto: 'Inactivo' }];

export default function Detalle({ id, alEditar, alVolver }) {
  const [persona, setPersona] = useState(null);
  const [listaRedes, setListaRedes] = useState([]);
  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [redId, setRedId] = useState(null);
  const [url, setUrl] = useState('');
  const [editTel, setEditTel] = useState(null);
  const [editPerfil, setEditPerfil] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargar = useCallback(async () => {
    try {
      const todas = await personas.completo();
      const encontrada = todas.find((p) => p.id === id);
      if (!encontrada) return alVolver();
      setPersona(encontrada);
      setListaRedes(await redes.listar());
    } catch (e) {
      setError(e.message);
    }
  }, [id, alVolver]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function hacer(accion, mensaje) {
    setError('');
    setExito('');
    try {
      await accion();
      if (mensaje) setExito(mensaje);
      await cargar();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  const agregarTelefono = () =>
    hacer(async () => {
      await telefonos.crear({ numero: numero.trim(), tipo, activo: true, usuarioId: id });
      setNumero('');
    }, 'Teléfono agregado');

  const guardarTelefono = () =>
    hacer(async () => {
      await telefonos.actualizar(editTel.id, { numero: editTel.numero.trim(), tipo: editTel.tipo, activo: editTel.activo });
      setEditTel(null);
    }, 'Teléfono actualizado');

  const agregarPerfil = () =>
    hacer(async () => {
      await perfiles.crear({ redSocialId: redId, usuarioId: id, urlPerfil: url.trim() });
      setUrl('');
      setRedId(null);
    }, 'Perfil agregado');

  const guardarPerfil = () =>
    hacer(async () => {
      await perfiles.actualizar(editPerfil.redSocialId, id, editPerfil.urlPerfil.trim());
      setEditPerfil(null);
    }, 'Perfil actualizado');

  const eliminarPersona = () =>
    hacer(async () => {
      await personas.eliminar(id);
      alVolver();
    });

  if (!persona) {
    return (
      <View style={estilos.pantalla}>
        <View style={estilos.contenido}>
          <Mensaje error={error} />
          {!error && <Cargando texto="Cargando persona..." />}
          <Boton texto="Volver" tipo="claro" alPulsar={alVolver} />
        </View>
      </View>
    );
  }

  const usadas = persona.perfiles.map((p) => p.redSocialId);
  const disponibles = listaRedes.filter((r) => !usadas.includes(r.id));

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={alVolver}>
        <Text style={[estilos.enlace, { textAlign: 'left' }]}>‹ Volver</Text>
      </TouchableOpacity>

      <View style={[estilos.tarjeta, { flexDirection: 'row', alignItems: 'center' }]}>
        <Avatar nombre={persona.nombre} apellido={persona.apellido} id={persona.id} />
        <View style={{ flex: 1 }}>
          <Text style={[estilos.nombre, { fontSize: 20 }]}>{persona.nombre} {persona.apellido}</Text>
          <Text style={estilos.detalle}>{persona.edad} años · {persona.ciudad}</Text>
          <Text style={estilos.detalle}>Nació el {persona.fechaNacimiento.slice(0, 10)}</Text>
        </View>
        <TouchableOpacity onPress={() => alEditar(persona)}>
          <Text style={estilos.accion}>Editar</Text>
        </TouchableOpacity>
      </View>

      <Mensaje error={error} exito={exito} />

      <Text style={estilos.seccion}>Teléfonos ({persona.telefonos.length})</Text>
      <View style={estilos.bloque}>
        {persona.telefonos.length === 0 && <Text style={[estilos.detalle, { paddingVertical: 14 }]}>Sin teléfonos registrados.</Text>}
        {persona.telefonos.map((t, i) => (
          <View key={t.id} style={[estilos.item, i === persona.telefonos.length - 1 && estilos.itemUltimo]}>
            {editTel && editTel.id === t.id ? (
              <View>
                <Campo etiqueta="Número" value={editTel.numero} onChangeText={(v) => setEditTel({ ...editTel, numero: v })} keyboardType="phone-pad" />
                <Opciones opciones={TIPOS} valor={editTel.tipo} alElegir={(v) => setEditTel({ ...editTel, tipo: v })} />
                <Opciones opciones={ESTADOS} valor={editTel.activo} alElegir={(v) => setEditTel({ ...editTel, activo: v })} />
                <View style={estilos.fila}>
                  <TouchableOpacity onPress={() => setEditTel(null)}>
                    <Text style={estilos.accion}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={guardarTelefono}>
                    <Text style={estilos.accion}>Guardar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={estilos.fila}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={estilos.nombre}>{t.numero}</Text>
                    <Text style={[estilos.etiquetaEstado, t.activo ? estilos.activo : estilos.inactivo]}>{t.activo ? 'Activo' : 'Inactivo'}</Text>
                  </View>
                  <Text style={estilos.detalle}>{t.tipo}</Text>
                </View>
                <TouchableOpacity onPress={() => setEditTel({ ...t })}>
                  <Text style={estilos.accion}>Editar</Text>
                </TouchableOpacity>
                <Quitar alConfirmar={() => hacer(() => telefonos.eliminar(t.id), 'Teléfono eliminado')} />
              </View>
            )}
          </View>
        ))}
      </View>
      <View style={estilos.editor}>
        <Campo etiqueta="Nuevo teléfono" value={numero} onChangeText={setNumero} keyboardType="phone-pad" placeholder="3001234567" />
        <Opciones opciones={TIPOS} valor={tipo} alElegir={setTipo} />
        <Boton texto="Agregar teléfono" alPulsar={agregarTelefono} desactivado={!numero.trim()} />
      </View>

      <Text style={estilos.seccion}>Redes sociales ({persona.perfiles.length})</Text>
      <View style={estilos.bloque}>
        {persona.perfiles.length === 0 && <Text style={[estilos.detalle, { paddingVertical: 14 }]}>Sin perfiles registrados.</Text>}
        {persona.perfiles.map((p, i) => (
          <View key={p.redSocialId} style={[estilos.item, i === persona.perfiles.length - 1 && estilos.itemUltimo]}>
            {editPerfil && editPerfil.redSocialId === p.redSocialId ? (
              <View>
                <Campo etiqueta={'Dirección en ' + p.redSocial} value={editPerfil.urlPerfil} onChangeText={(v) => setEditPerfil({ ...editPerfil, urlPerfil: v })} keyboardType="url" />
                <View style={estilos.fila}>
                  <TouchableOpacity onPress={() => setEditPerfil(null)}>
                    <Text style={estilos.accion}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={guardarPerfil}>
                    <Text style={estilos.accion}>Guardar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={estilos.fila}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={estilos.nombre}>{p.redSocial}</Text>
                  <TouchableOpacity onPress={() => Linking.openURL(p.urlPerfil)}>
                    <Text style={[estilos.detalle, { color: '#4f46e5' }]} numberOfLines={1}>{p.urlPerfil}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => setEditPerfil({ ...p })}>
                  <Text style={estilos.accion}>Editar</Text>
                </TouchableOpacity>
                <Quitar alConfirmar={() => hacer(() => perfiles.eliminar(p.redSocialId, id), 'Perfil eliminado')} />
              </View>
            )}
          </View>
        ))}
      </View>
      <View style={estilos.editor}>
        {disponibles.length > 0 ? (
          <>
            <Text style={estilos.etiqueta}>Nuevo perfil</Text>
            <Opciones opciones={disponibles.map((r) => ({ valor: r.id, texto: r.nombre }))} valor={redId} alElegir={setRedId} />
            <Campo value={url} onChangeText={setUrl} keyboardType="url" placeholder="https://..." />
            <Boton texto="Agregar perfil" alPulsar={agregarPerfil} desactivado={!redId || !url.trim()} />
          </>
        ) : (
          <Text style={estilos.detalle}>{listaRedes.length === 0 ? 'Primero crea redes sociales en la pestaña Redes.' : 'Ya tiene un perfil en todas las redes. Crea más en la pestaña Redes.'}</Text>
        )}
      </View>

      <Text style={estilos.seccion}>Zona de cuidado</Text>
      <BotonEliminar texto="Eliminar persona" alConfirmar={eliminarPersona} />
    </ScrollView>
  );
}
