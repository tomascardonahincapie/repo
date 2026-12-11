import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { estilos, color } from './src/estilos';
import { auth, cargarSesion, cerrarSesion, cuandoExpire, codigoDeGoogle, limpiarDireccion, guardarSesion, revisarRegresoAApp } from './src/api';
import { Boton } from './src/components';
import Ingreso from './src/pantallas/Ingreso';
import Personas from './src/pantallas/Personas';
import FormPersona from './src/pantallas/FormPersona';
import Detalle from './src/pantallas/Detalle';
import Reporte from './src/pantallas/Reporte';
import Cuenta from './src/pantallas/Cuenta';
import Redes from './src/pantallas/Redes';

const PESTANAS = [
  { id: 'personas', texto: 'Personas' },
  { id: 'redes', texto: 'Redes' },
  { id: 'reporte', texto: 'Reporte' },
  { id: 'cuenta', texto: 'Cuenta' }
];

export default function App() {
  const [listo, setListo] = useState(false);
  const [sesion, setSesion] = useState(false);
  const [pestana, setPestana] = useState('personas');
  const [vista, setVista] = useState({ nombre: 'lista' });
  const [version, setVersion] = useState(0);
  const [errorGoogle, setErrorGoogle] = useState('');
  const [enlaceApp, setEnlaceApp] = useState(null);

  const salir = useCallback(async () => {
    await cerrarSesion();
    setSesion(false);
    setPestana('personas');
    setVista({ nombre: 'lista' });
  }, []);

  useEffect(() => {
    cuandoExpire(salir);
    async function iniciar() {
      const regreso = revisarRegresoAApp();
      if (regreso === 'google') return;
      if (regreso) {
        setEnlaceApp(regreso);
        setListo(true);
        return;
      }
      const codigo = codigoDeGoogle();
      if (codigo) {
        limpiarDireccion();
        try {
          const respuesta = await auth.canjear(codigo);
          await guardarSesion(respuesta.token);
        } catch (e) {
          setErrorGoogle('No se pudo entrar con Google: ' + e.message);
        }
      }
      setSesion(!!(await cargarSesion()));
      setListo(true);
    }
    iniciar();
  }, [salir]);

  function cambiarPestana(id) {
    if (id === 'personas' && pestana === 'personas') volverALista();
    setPestana(id);
  }

  const volverALista = useCallback(() => {
    setVista({ nombre: 'lista' });
    setVersion((v) => v + 1);
  }, []);

  if (!listo) {
    return (
      <View style={[estilos.pantalla, { justifyContent: 'center' }]}>
        <ActivityIndicator color={color.primario} size="large" />
      </View>
    );
  }

  if (enlaceApp) {
    return (
      <View style={[estilos.pantalla, { justifyContent: 'center' }]}>
        <View style={estilos.contenido}>
          <Text style={estilos.titulo}>Listo</Text>
          <Text style={estilos.subtitulo}>Ya entraste con Google. Vuelve a la app para continuar.</Text>
          <Boton texto="Abrir la app" alPulsar={() => (window.location.href = enlaceApp)} />
        </View>
      </View>
    );
  }

  if (!sesion) {
    return (
      <>
        <StatusBar style="light" />
        <Ingreso errorInicial={errorGoogle} alIngresar={() => setSesion(true)} />
      </>
    );
  }

  let contenido;
  if (pestana === 'reporte') contenido = <Reporte />;
  else if (pestana === 'redes') contenido = <Redes />;
  else if (pestana === 'cuenta') contenido = <Cuenta alSalir={salir} />;
  else if (vista.nombre === 'form')
    contenido = (
      <FormPersona
        persona={vista.persona}
        alGuardar={() => (vista.persona ? setVista({ nombre: 'detalle', id: vista.persona.id }) : volverALista())}
        alCancelar={() => (vista.persona ? setVista({ nombre: 'detalle', id: vista.persona.id }) : volverALista())}
      />
    );
  else if (vista.nombre === 'detalle') contenido = <Detalle key={vista.id} id={vista.id} alEditar={(persona) => setVista({ nombre: 'form', persona })} alVolver={volverALista} />;
  else contenido = <Personas key={version} alAbrir={(p) => setVista({ nombre: 'detalle', id: p.id })} alNueva={() => setVista({ nombre: 'form', persona: null })} />;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>{contenido}</View>
      <View style={estilos.barra}>
        <View style={estilos.barraInterior}>
          {PESTANAS.map((p) => (
            <TouchableOpacity key={p.id} style={[estilos.pestana, pestana === p.id && estilos.pestanaFondoActivo]} onPress={() => cambiarPestana(p.id)}>
              <Text style={[estilos.pestanaTexto, pestana === p.id && estilos.pestanaActiva]}>{p.texto}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}
