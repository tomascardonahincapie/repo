import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { estilos } from '../estilos';
import { Avatar, Boton, BotonEliminar, Campo, Mensaje, Opciones } from '../components';
import { personas, telefonos, redes, perfiles } from '../api';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'].map((t) => ({ valor: t, texto: t }));

export default function Detalle({ id, alEditar, alVolver }) {
  const [persona, setPersona] = useState(null);
  const [listaRedes, setListaRedes] = useState([]);
  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [redId, setRedId] = useState(null);
  const [url, setUrl] = useState('');
  const [redNueva, setRedNueva] = useState('');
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
    } catch (e) {
      setError(e.message);
    }
  }

  const agregarTelefono = () =>
    hacer(async () => {
      await telefonos.crear({ numero: numero.trim(), tipo, activo: true, usuarioId: id });
      setNumero('');
    }, 'Teléfono agregado');

  const crearRed = () =>
    hacer(async () => {
      await redes.crear(redNueva.trim());
      setRedNueva('');
    }, 'Red social creada');

  const agregarPerfil = () =>
    hacer(async () => {
      await perfiles.crear({ redSocialId: redId, usuarioId: id, urlPerfil: url.trim() });
      setUrl('');
    }, 'Perfil agregado');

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
          <Text style={estilos.detalle}>Cargando...</Text>
        </View>
      </View>
    );
  }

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
      </View>
      <Mensaje error={error} exito={exito} />
      <Boton texto="Editar datos" tipo="claro" alPulsar={() => alEditar(persona)} />

      <Text style={estilos.seccion}>Teléfonos</Text>
      {persona.telefonos.length === 0 && <Text style={estilos.detalle}>Sin teléfonos.</Text>}
      {persona.telefonos.map((t) => (
        <View key={t.id} style={[estilos.tarjeta, estilos.fila]}>
          <View>
            <Text style={estilos.nombre}>{t.numero}</Text>
            <Text style={estilos.detalle}>{t.tipo}</Text>
          </View>
          <TouchableOpacity onPress={() => hacer(() => telefonos.eliminar(t.id), 'Teléfono eliminado')}>
            <Text style={{ color: '#dc2626', fontWeight: '700' }}>Quitar</Text>
          </TouchableOpacity>
        </View>
      ))}
      <Campo etiqueta="Nuevo teléfono" value={numero} onChangeText={setNumero} keyboardType="phone-pad" placeholder="3001234567" />
      <Opciones opciones={TIPOS} valor={tipo} alElegir={setTipo} />
      <Boton texto="Agregar teléfono" alPulsar={agregarTelefono} />

      <Text style={estilos.seccion}>Redes sociales</Text>
      {persona.perfiles.length === 0 && <Text style={estilos.detalle}>Sin perfiles.</Text>}
      {persona.perfiles.map((p) => (
        <View key={p.redSocialId} style={[estilos.tarjeta, estilos.fila]}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={estilos.nombre}>{p.redSocial}</Text>
            <Text style={estilos.detalle}>{p.urlPerfil}</Text>
          </View>
          <TouchableOpacity onPress={() => hacer(() => perfiles.eliminar(p.redSocialId, id), 'Perfil eliminado')}>
            <Text style={{ color: '#dc2626', fontWeight: '700' }}>Quitar</Text>
          </TouchableOpacity>
        </View>
      ))}
      {listaRedes.length > 0 && <Opciones opciones={listaRedes.map((r) => ({ valor: r.id, texto: r.nombre }))} valor={redId} alElegir={setRedId} />}
      <Campo etiqueta="Dirección del perfil" value={url} onChangeText={setUrl} keyboardType="url" placeholder="https://..." />
      <Boton texto="Agregar perfil" alPulsar={agregarPerfil} desactivado={!redId} />
      <Campo etiqueta="¿Falta la red? Crear nueva" value={redNueva} onChangeText={setRedNueva} placeholder="Instagram" autoCapitalize="words" />
      <Boton texto="Crear red social" tipo="claro" alPulsar={crearRed} desactivado={!redNueva.trim()} />

      <Text style={estilos.seccion}>Zona de cuidado</Text>
      <BotonEliminar texto="Eliminar persona" alConfirmar={eliminarPersona} />
    </ScrollView>
  );
}
