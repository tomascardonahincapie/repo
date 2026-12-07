import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, Linking } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Mensaje } from '../componentes';
import { auth, guardarSesion } from '../api';

function extraerCodigo(texto) {
  const limpio = texto.trim();
  try {
    const objeto = JSON.parse(limpio);
    if (objeto.codigo) return objeto.codigo;
  } catch (e) {}
  const encontrado = limpio.match(/codigo=([A-Za-z0-9_-]+)/) || limpio.match(/"codigo"\s*:\s*"([^"]+)"/);
  return encontrado ? encontrado[1] : limpio;
}

export default function Ingreso({ alIngresar }) {
  const [modo, setModo] = useState('login');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  async function ejecutar(accion) {
    setError('');
    setExito('');
    setCargando(true);
    try {
      await accion();
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  }

  function entrar(respuesta) {
    return guardarSesion(respuesta.token).then(alIngresar);
  }

  function cambiar(nuevo) {
    setModo(nuevo);
    setError('');
    setExito('');
  }

  const ingresar = () =>
    ejecutar(async () => {
      try {
        await entrar(await auth.login(correo.trim(), password));
      } catch (e) {
        if (e.estado === 403) {
          setModo('verificar');
          setExito('Tu cuenta aún no está verificada. Escribe el código que llegó a tu correo.');
          return;
        }
        throw e;
      }
    });

  const registrar = () =>
    ejecutar(async () => {
      await auth.registro({ correo: correo.trim(), password, nombre: nombre.trim() });
      setModo('verificar');
      setExito('Te enviamos un código de 6 dígitos al correo.');
    });

  const verificar = () =>
    ejecutar(async () => {
      const respuesta = await auth.verificar(correo.trim(), codigo.trim());
      setModo('login');
      setCodigo('');
      setExito(respuesta.mensaje);
    });

  const reenviar = () =>
    ejecutar(async () => {
      const respuesta = await auth.reenviar(correo.trim());
      setExito(respuesta.mensaje);
    });

  const canjear = () =>
    ejecutar(async () => {
      await entrar(await auth.canjear(extraerCodigo(codigo)));
    });

  const titulos = { login: 'Iniciar sesión', registro: 'Crear cuenta', verificar: 'Verificar correo', google: 'Ingreso con Google' };

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>Gestión de personal</Text>
      <Text style={estilos.subtitulo}>{titulos[modo]}</Text>
      <Mensaje error={error} exito={exito} />

      {modo !== 'google' && <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} keyboardType="email-address" placeholder="correo@ejemplo.com" />}
      {modo === 'registro' && <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} autoCapitalize="words" />}
      {(modo === 'login' || modo === 'registro') && <Campo etiqueta="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />}

      {modo === 'login' && (
        <>
          <Boton texto="Ingresar" alPulsar={ingresar} cargando={cargando} />
          <Boton texto="Ingresar con Google" tipo="claro" alPulsar={() => cambiar('google')} />
          <TouchableOpacity onPress={() => cambiar('registro')}>
            <Text style={estilos.enlace}>No tengo cuenta: registrarme</Text>
          </TouchableOpacity>
        </>
      )}

      {modo === 'registro' && (
        <>
          <Boton texto="Crear cuenta" alPulsar={registrar} cargando={cargando} />
          <TouchableOpacity onPress={() => cambiar('login')}>
            <Text style={estilos.enlace}>Ya tengo cuenta</Text>
          </TouchableOpacity>
        </>
      )}

      {modo === 'verificar' && (
        <>
          <Campo etiqueta="Código de 6 dígitos" value={codigo} onChangeText={setCodigo} keyboardType="number-pad" maxLength={6} />
          <Boton texto="Verificar" alPulsar={verificar} cargando={cargando} />
          <Boton texto="Reenviar código" tipo="claro" alPulsar={reenviar} desactivado={cargando} />
          <TouchableOpacity onPress={() => cambiar('login')}>
            <Text style={estilos.enlace}>Volver</Text>
          </TouchableOpacity>
        </>
      )}

      {modo === 'google' && (
        <>
          <Text style={[estilos.detalle, { marginBottom: 12 }]}>
            1. Abre Google y acepta. Verás una página con un código.{'\n'}2. Copia todo ese texto, vuelve aquí y pégalo.
          </Text>
          <Boton texto="Abrir Google" tipo="claro" alPulsar={() => Linking.openURL(auth.urlGoogle)} />
          <Campo etiqueta="Código recibido" value={codigo} onChangeText={setCodigo} multiline />
          <Boton texto="Entrar" alPulsar={canjear} cargando={cargando} desactivado={!codigo.trim()} />
          <TouchableOpacity onPress={() => cambiar('login')}>
            <Text style={estilos.enlace}>Volver</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}
