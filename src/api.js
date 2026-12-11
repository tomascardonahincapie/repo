import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { AUTH_URL, GESTION_URL, REPORTES_URL, APP_URL } from './config';

let token = null;
let alExpirar = () => {};

export function cuandoExpire(funcion) {
  alExpirar = funcion;
}

export async function cargarSesion() {
  token = await AsyncStorage.getItem('token');
  return token;
}

export async function guardarSesion(nuevo) {
  token = nuevo;
  await AsyncStorage.setItem('token', nuevo);
}

export async function cerrarSesion() {
  token = null;
  await AsyncStorage.removeItem('token');
}

const CAMPOS = {
  correo: 'Correo',
  password: 'Contraseña',
  nombre: 'Nombre',
  apellido: 'Apellido',
  fechaNacimiento: 'Fecha de nacimiento',
  ciudad: 'Ciudad',
  numero: 'Número',
  tipo: 'Tipo',
  urlPerfil: 'Dirección del perfil',
  codigo: 'Código'
};

function textoError(datos, estado) {
  const lista = Array.isArray(datos.detalles) ? datos.detalles : [];
  if (lista.length) return lista.map((d) => (typeof d === 'string' ? d : (CAMPOS[d.campo] || d.campo) + ': ' + d.mensaje)).join('. ');
  return datos.error || 'Error ' + estado;
}

async function pedir(base, ruta, metodo = 'GET', cuerpo) {
  const cabeceras = { 'Content-Type': 'application/json' };
  if (token) cabeceras.Authorization = 'Bearer ' + token;
  let respuesta;
  try {
    respuesta = await fetch(base + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch (e) {
    throw new Error('No se pudo conectar. Si el servidor estaba dormido, espera un minuto y reintenta.');
  }
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token && base !== AUTH_URL) alExpirar();
    const error = new Error(textoError(datos, respuesta.status));
    error.estado = respuesta.status;
    throw error;
  }
  return datos;
}

export const auth = {
  registro: (datos) => pedir(AUTH_URL, '/api/auth/registro', 'POST', datos),
  verificar: (correo, codigo) => pedir(AUTH_URL, '/api/auth/verificar', 'POST', { correo, codigo }),
  reenviar: (correo) => pedir(AUTH_URL, '/api/auth/reenviar-verificacion', 'POST', { correo }),
  login: (correo, password) => pedir(AUTH_URL, '/api/auth/login', 'POST', { correo, password }),
  canjear: (codigo) => pedir(AUTH_URL, '/api/auth/oauth/token', 'POST', { codigo }),
  perfil: () => pedir(AUTH_URL, '/api/auth/perfil'),
  urlGoogle: AUTH_URL + '/api/auth/google'
};

export const personas = {
  completo: () => pedir(GESTION_URL, '/api/usuarios/completo'),
  crear: (datos) => pedir(GESTION_URL, '/api/usuarios', 'POST', datos),
  actualizar: (id, datos) => pedir(GESTION_URL, '/api/usuarios/' + id, 'PUT', datos),
  eliminar: (id) => pedir(GESTION_URL, '/api/usuarios/' + id, 'DELETE')
};

export const telefonos = {
  crear: (datos) => pedir(GESTION_URL, '/api/telefonos', 'POST', datos),
  actualizar: (id, datos) => pedir(GESTION_URL, '/api/telefonos/' + id, 'PUT', datos),
  eliminar: (id) => pedir(GESTION_URL, '/api/telefonos/' + id, 'DELETE')
};

export const redes = {
  listar: () => pedir(GESTION_URL, '/api/redes-sociales'),
  crear: (nombre) => pedir(GESTION_URL, '/api/redes-sociales', 'POST', { nombre }),
  actualizar: (id, nombre) => pedir(GESTION_URL, '/api/redes-sociales/' + id, 'PUT', { nombre }),
  eliminar: (id) => pedir(GESTION_URL, '/api/redes-sociales/' + id, 'DELETE')
};

export const perfiles = {
  listar: () => pedir(GESTION_URL, '/api/perfiles-sociales'),
  actualizar: (redId, usuarioId, urlPerfil) => pedir(GESTION_URL, '/api/perfiles-sociales/' + redId + '/' + usuarioId, 'PUT', { urlPerfil }),
  crear: (datos) => pedir(GESTION_URL, '/api/perfiles-sociales', 'POST', datos),
  eliminar: (redId, usuarioId) => pedir(GESTION_URL, '/api/perfiles-sociales/' + redId + '/' + usuarioId, 'DELETE')
};

export async function descargarReporte() {
  const url = REPORTES_URL + '/api/reportes/personas';
  const cabeceras = { Authorization: 'Bearer ' + token };
  if (Platform.OS === 'web') {
    const respuesta = await fetch(url, { headers: cabeceras });
    if (respuesta.status === 401) alExpirar();
    if (!respuesta.ok) throw new Error('No se pudo generar el reporte (' + respuesta.status + ')');
    const archivo = await respuesta.blob();
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = 'reporte_personas.pdf';
    enlace.click();
    return;
  }
  const resultado = await FileSystem.downloadAsync(url, FileSystem.cacheDirectory + 'reporte_personas.pdf', { headers: cabeceras });
  if (resultado.status === 401) alExpirar();
  if (resultado.status !== 200) throw new Error('No se pudo generar el reporte (' + resultado.status + ')');
  await Sharing.shareAsync(resultado.uri, { mimeType: 'application/pdf', dialogTitle: 'Reporte de personas' });
}

export function codigoDeGoogle() {
  if (Platform.OS !== 'web') return null;
  return new URLSearchParams(window.location.search).get('codigo');
}

export function limpiarDireccion() {
  if (Platform.OS === 'web') window.history.replaceState(null, '', window.location.pathname);
}

export function irAGoogle() {
  window.location.href = auth.urlGoogle;
}

export function revisarRegresoAApp() {
  if (Platform.OS !== 'web') return null;
  const parametros = new URLSearchParams(window.location.search);
  if (parametros.get('volver') === 'app') {
    localStorage.setItem('volverApp', String(Date.now()));
    irAGoogle();
    return 'google';
  }
  const marca = Number(localStorage.getItem('volverApp') || 0);
  const codigo = parametros.get('codigo');
  if (codigo && Date.now() - marca < 600000) {
    localStorage.removeItem('volverApp');
    const enlace = 'gestionpersonal://auth?codigo=' + encodeURIComponent(codigo);
    window.location.href = enlace;
    return enlace;
  }
  return null;
}

export async function googleDesdeApp() {
  const resultado = await WebBrowser.openAuthSessionAsync(APP_URL + '/?volver=app', 'gestionpersonal://auth');
  if (resultado.type !== 'success') return null;
  const encontrado = resultado.url.match(/codigo=([^&]+)/);
  return encontrado ? decodeURIComponent(encontrado[1]) : null;
}

export async function estadoServicios() {
  const servicios = [
    { nombre: 'Autenticación', url: AUTH_URL },
    { nombre: 'Gestión de personal', url: GESTION_URL },
    { nombre: 'Reportes', url: REPORTES_URL }
  ];
  return Promise.all(
    servicios.map(async (s) => {
      const inicio = Date.now();
      try {
        const respuesta = await fetch(s.url + '/');
        return { ...s, activo: respuesta.ok, ms: Date.now() - inicio };
      } catch (e) {
        return { ...s, activo: false, ms: Date.now() - inicio };
      }
    })
  );
}
