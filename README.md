# App móvil de gestión de personal (React Native + Expo)

Cliente móvil del backend de microservicios. Usa las mismas direcciones públicas desplegadas en Render y funciona en Android, iOS y navegador.

## Qué hace

- Registro con correo y código de verificación, ingreso con correo e ingreso con Google.
- Lista, busca, crea, edita y elimina personas.
- Agrega y quita teléfonos y perfiles de redes sociales de cada persona.
- Genera el reporte PDF y lo abre o comparte desde el teléfono.

## Ver la app en el teléfono

1. Instale la aplicación **Expo Go** (Play Store o App Store).
2. En el computador, con Node.js 20.12 o superior:

```
npm install
npx expo start
```

3. Escanee el código QR de la terminal con Expo Go (Android) o con la cámara (iPhone). El teléfono y el computador deben estar en la misma red Wi-Fi. Si no conectan, use `npx expo start --tunnel`.

Para abrirla en el navegador: `npm run web`.

## Abrirla desde un solo archivo

`app-movil.html` es la app completa en un único archivo. Descárguelo al teléfono o al computador y ábralo con Chrome, Edge o Safari: funciona sin instalar nada y se conecta al backend desplegado. Para regenerarlo después de cambiar el código: `npm run html`.

## Direcciones del backend

Están en `src/config.js`. Cambie ahí las tres direcciones si los servicios se despliegan en otro lugar.

## Ingreso con Google

El servicio de autenticación devuelve un código de un solo uso en una página. En la app pulse **Ingresar con Google**, acepte en el navegador, copie el texto que aparece, vuelva y péguelo. La app lo canjea por el token.

## Estructura

| Archivo | Función |
| --- | --- |
| `App.js` | Sesión, pestañas y navegación entre pantallas |
| `src/api.js` | Llamadas a los tres servicios, token guardado y descarga del PDF |
| `src/pantallas/` | Ingreso, Personas, FormPersona, Detalle, Reporte y Cuenta |
| `src/components/` | Boton, Campo, Opciones, Mensaje y BotonEliminar, un archivo por componente |
| `src/estilos.js` | Colores y estilos compartidos |

El servidor gratuito de Render se duerme tras 15 minutos sin uso: la primera petición puede tardar cerca de un minuto.
