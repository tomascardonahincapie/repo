import { StyleSheet, Platform, StatusBar } from 'react-native';

export const color = {
  primario: '#2f5d50',
  fondo: '#f4f6f5',
  tarjeta: '#ffffff',
  texto: '#1d2b27',
  suave: '#66756f',
  borde: '#d9e0dd',
  error: '#b3261e',
  exito: '#1b7a4b'
};

export const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: color.fondo, paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 8 },
  contenido: { padding: 16, paddingBottom: 40 },
  titulo: { fontSize: 24, fontWeight: '700', color: color.texto, marginBottom: 4 },
  subtitulo: { fontSize: 14, color: color.suave, marginBottom: 16 },
  seccion: { fontSize: 16, fontWeight: '700', color: color.texto, marginTop: 20, marginBottom: 8 },
  tarjeta: { backgroundColor: color.tarjeta, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: color.borde },
  nombre: { fontSize: 17, fontWeight: '600', color: color.texto },
  detalle: { fontSize: 14, color: color.suave, marginTop: 2 },
  campo: { backgroundColor: color.tarjeta, borderWidth: 1, borderColor: color.borde, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: color.texto, marginBottom: 10 },
  etiqueta: { fontSize: 13, color: color.suave, marginBottom: 4 },
  boton: { backgroundColor: color.primario, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 4, marginBottom: 8 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  botonClaro: { backgroundColor: color.tarjeta, borderWidth: 1, borderColor: color.primario },
  botonClaroTexto: { color: color.primario },
  botonPeligro: { backgroundColor: color.error },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filaWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { borderWidth: 1, borderColor: color.borde, backgroundColor: color.tarjeta, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6, marginBottom: 6 },
  chipActivo: { backgroundColor: color.primario, borderColor: color.primario },
  chipTexto: { fontSize: 13, color: color.texto },
  chipTextoActivo: { color: '#fff' },
  mensajeError: { backgroundColor: '#fdecea', color: color.error, padding: 10, borderRadius: 8, marginBottom: 10 },
  mensajeExito: { backgroundColor: '#e6f4ec', color: color.exito, padding: 10, borderRadius: 8, marginBottom: 10 },
  barra: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.borde, backgroundColor: color.tarjeta },
  pestana: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  pestanaTexto: { fontSize: 14, color: color.suave },
  pestanaActiva: { color: color.primario, fontWeight: '700' },
  enlace: { color: color.primario, fontSize: 15, textAlign: 'center', paddingVertical: 8 }
});
