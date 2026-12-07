import { StyleSheet, Platform, StatusBar } from 'react-native';

export const color = {
  primario: '#4f46e5',
  primarioOscuro: '#3730a3',
  primarioSuave: '#eef2ff',
  fondo: '#f5f7fb',
  tarjeta: '#ffffff',
  texto: '#111827',
  suave: '#6b7280',
  borde: '#e5e7eb',
  error: '#dc2626',
  errorSuave: '#fef2f2',
  exito: '#059669',
  exitoSuave: '#ecfdf5'
};

export const avatares = ['#4f46e5', '#0891b2', '#db2777', '#ea580c', '#16a34a', '#7c3aed'];

const sombra = Platform.select({
  web: { boxShadow: '0 4px 14px rgba(17, 24, 39, 0.06)' },
  default: { shadowColor: '#111827', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }
});

export const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: color.fondo, paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 8 },
  contenido: { padding: 20, paddingBottom: 40, width: '100%', maxWidth: 560, alignSelf: 'center' },
  titulo: { fontSize: 28, fontWeight: '800', color: color.texto, marginBottom: 4 },
  subtitulo: { fontSize: 15, color: color.suave, marginBottom: 18 },
  seccion: { fontSize: 13, fontWeight: '700', color: color.suave, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 24, marginBottom: 10 },
  tarjeta: { backgroundColor: color.tarjeta, borderRadius: 16, padding: 16, marginBottom: 12, ...sombra },
  nombre: { fontSize: 17, fontWeight: '700', color: color.texto },
  detalle: { fontSize: 14, color: color.suave, marginTop: 2 },
  campo: { backgroundColor: color.tarjeta, borderWidth: 1, borderColor: color.borde, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: color.texto, marginBottom: 12 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: color.texto, marginBottom: 6 },
  boton: { backgroundColor: color.primario, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4, marginBottom: 10 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonClaro: { backgroundColor: color.primarioSuave },
  botonClaroTexto: { color: color.primario },
  botonPeligro: { backgroundColor: color.error },
  botonGoogle: { backgroundColor: color.tarjeta, borderWidth: 1, borderColor: color.borde, flexDirection: 'row', justifyContent: 'center' },
  botonGoogleTexto: { color: color.texto },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filaWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { borderWidth: 1, borderColor: color.borde, backgroundColor: color.tarjeta, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, marginRight: 8, marginBottom: 8 },
  chipActivo: { backgroundColor: color.primario, borderColor: color.primario },
  chipTexto: { fontSize: 14, color: color.texto },
  chipTextoActivo: { color: '#fff', fontWeight: '600' },
  mensajeError: { backgroundColor: color.errorSuave, color: color.error, padding: 12, borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  mensajeExito: { backgroundColor: color.exitoSuave, color: color.exito, padding: 12, borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  barra: { flexDirection: 'row', backgroundColor: color.tarjeta, paddingHorizontal: 12, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 26 : 10, borderTopWidth: 1, borderTopColor: color.borde },
  pestana: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, marginHorizontal: 4 },
  pestanaFondoActivo: { backgroundColor: color.primarioSuave },
  pestanaTexto: { fontSize: 14, fontWeight: '600', color: color.suave },
  pestanaActiva: { color: color.primario },
  enlace: { color: color.primario, fontSize: 15, fontWeight: '600', textAlign: 'center', paddingVertical: 10 },
  cabecera: { backgroundColor: color.primario, paddingTop: Platform.OS === 'ios' ? 70 : (StatusBar.currentHeight || 24) + 36, paddingBottom: 60, paddingHorizontal: 24 },
  cabeceraTitulo: { fontSize: 30, fontWeight: '800', color: '#fff' },
  cabeceraTexto: { fontSize: 15, color: '#c7d2fe', marginTop: 6 },
  panel: { backgroundColor: color.tarjeta, borderRadius: 20, padding: 20, marginTop: -40, marginHorizontal: 16, width: 'auto', maxWidth: 520, alignSelf: 'stretch', ...sombra },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarTexto: { color: '#fff', fontSize: 17, fontWeight: '700' },
  insignia: { backgroundColor: color.primarioSuave, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  insigniaTexto: { color: color.primario, fontSize: 13, fontWeight: '700' },
  separador: { flexDirection: 'row', alignItems: 'center', marginVertical: 12 },
  linea: { flex: 1, height: 1, backgroundColor: color.borde },
  separadorTexto: { marginHorizontal: 10, color: color.suave, fontSize: 13 }
});
