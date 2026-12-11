import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, Platform } from 'react-native';
import { estilos } from '../estilos';
import { Boton, Campo, Mensaje } from '../components';
import { auth, guardarSesion, irAGoogle, googleDesdeApp } from '../api';

export default function Ingreso({ alIngresar, errorInicial }) {
  const [modo, setModo] = useState('login');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(errorInicial || '');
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

  function google() {
    if (Platform.OS === 'web') {
      setCargando(true);
      irAGoogle();
      return;
    }
    ejecutar(async () => {
      const codigo = await googleDesdeApp();
      if (!codigo) throw new Error('Se canceló el ingreso con Google.');
      await entrar(await auth.canjear(codigo));
    });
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

  const titulos = { login: 'Inicia sesión para continuar', registro: 'Crea tu cuenta', verificar: 'Verifica tu correo' };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f7fb' }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={estilos.cabecera}>
        <View style={estilos.cabeceraInterior}>
          <Text style={estilos.cabeceraTitulo}>Gestión de personal</Text>
          <Text style={estilos.cabeceraTexto}>{titulos[modo]}</Text>
        </View>
      </View>

      <View style={[estilos.panel, { alignSelf: 'center', width: '92%' }]}>
        <Mensaje error={error} exito={exito} />

        <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} keyboardType="email-address" placeholder="correo@ejemplo.com" />
        {modo === 'registro' && <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} autoCapitalize="words" placeholder="Tu nombre" />}
        {(modo === 'login' || modo === 'registro') && <Campo etiqueta="Contraseña" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />}

        {modo === 'login' && (
          <>
            <Boton texto="Ingresar" alPulsar={ingresar} cargando={cargando} />
            <View style={estilos.separador}>
              <View style={estilos.linea} />
              <Text style={estilos.separadorTexto}>o</Text>
              <View style={estilos.linea} />
            </View>
            <Boton texto="Continuar con Google" tipo="google" alPulsar={google} desactivado={cargando} />
            <TouchableOpacity onPress={() => cambiar('registro')}>
              <Text style={estilos.enlace}>¿No tienes cuenta? Regístrate</Text>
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
            <Campo etiqueta="Código de 6 dígitos" value={codigo} onChangeText={setCodigo} keyboardType="number-pad" maxLength={6} placeholder="123456" />
            <Boton texto="Verificar" alPulsar={verificar} cargando={cargando} />
            <Boton texto="Reenviar código" tipo="claro" alPulsar={reenviar} desactivado={cargando} />
            <TouchableOpacity onPress={() => cambiar('login')}>
              <Text style={estilos.enlace}>Volver</Text>
            </TouchableOpacity>
          </>
        )}

      </View>
    </ScrollView>
  );
}
