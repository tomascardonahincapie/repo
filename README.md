# App móvil de gestión de personal (React Native + Expo)

Cliente móvil del backend de microservicios. Usa las mismas direcciones públicas desplegadas en Render y funciona en Android, iOS y navegador.

## Qué hace

- Registro con correo y código de verificación, ingreso con correo e ingreso automático con Google.
- **Personas:** resumen con totales, búsqueda, crear, editar y eliminar.
- **Detalle de cada persona:** agregar, editar (número, tipo, activo o inactivo) y quitar teléfonos; agregar, editar y quitar perfiles de redes sociales. Toda eliminación pide confirmación.
- **Redes:** catálogo de redes sociales; crear, renombrar y eliminar (una red con perfiles asignados no se puede eliminar).
- **Reporte:** descarga el PDF generado por el microservicio de reportes.
- **Cuenta:** datos de la sesión y estado en vivo de los tres microservicios.
- Los errores del backend se muestran con el campo y el motivo, y se avisa cuando el servidor gratuito está despertando.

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

## Generar el APK

El APK se compila en GitHub Actions con el flujo `.github/workflows/apk.yml`:

1. Cada cambio que se sube a la rama `app-movil` genera el APK solo. Se ve en GitHub, en **Actions → Generar APK**.
2. Al terminar (unos 20 minutos), descargue el artefacto `gestion-personal-apk` y descomprímalo.
3. Copie `app-release.apk` al teléfono y ábralo para instalarlo (Android pedirá permitir apps de origen desconocido).

El APK está compilado para teléfonos de 64 bits (`arm64-v8a`), que son casi todos los actuales. En el APK el ingreso con Google abre el navegador y vuelve solo a la app con el enlace `gestionpersonal://`.

## Direcciones del backend

Están en `src/config.js`. Cambie ahí las tres direcciones si los servicios se despliegan en otro lugar.

## Ingreso con Google

En la web el ingreso es automático: la app abre Google en la misma pestaña, el servicio de autenticación devuelve a la app con `?codigo=...` (variable `APP_REDIRECT_URL` del servicio apuntando a la dirección de la app), y la app canjea ese código por el token sin que el usuario escriba nada. En el APK, la app abre la dirección web con `?volver=app`; esa página guarda una marca, va a Google y, al regresar con el código, lo envía a la app con `gestionpersonal://auth?codigo=...` sin canjearlo en la web. En Expo Go el ingreso con Google no funciona porque Expo Go no recibe ese enlace; use el APK o la web.

## Estructura

| Archivo | Función |
| --- | --- |
| `App.js` | Sesión, pestañas y navegación entre pantallas |
| `src/api.js` | Llamadas a los tres servicios, token guardado y descarga del PDF |
| `src/pantallas/` | Ingreso, Personas, FormPersona, Detalle, Redes, Reporte y Cuenta |
| `src/components/` | Boton, Campo, Opciones, Mensaje, BotonEliminar, Avatar, Estadistica, Quitar, Cargando y Vacio, un archivo por componente |
| `src/estilos.js` | Colores y estilos compartidos |

El servidor gratuito de Render se duerme tras 15 minutos sin uso: la primera petición puede tardar cerca de un minuto.
