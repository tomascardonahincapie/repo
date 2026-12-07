# Backend de gestión de personal (microservicios)

Evaluación SENA · Tecnólogo en Análisis y Desarrollo de Software · Node.js
Aprendiz: Tomás Cardona Hincapié

Backend en Node.js con arquitectura de microservicios y API REST. Los usuarios se registran con correo (verificado con EmailJS) o inician sesión con Google o Facebook (OAuth 2.0). Todos los servicios usan el mismo `JWT_SECRET`: autenticación firma el token y los otros dos lo verifican.

```mermaid
flowchart LR
  C[App React Native o Postman] -->|1. login| A[srv-autenticacion :3001]
  C -->|2. JWT| G[srv-gestion :3000]
  C -->|3. JWT| R[srv-reportes :3002]
  R -->|HTTPS + JWT| G
  A --> DB[(Supabase PostgreSQL)]
  G --> DB
  A --> E[EmailJS / Google / Facebook]
```

Para desplegar y entregar siga `GUIA_PASO_A_PASO.md`. El archivo `render.yaml` crea los tres servicios en Render (cada uno desde su rama) y `scripts/probar_despliegue.js` prueba el sistema desplegado y genera el PDF de ejemplo.

## Ramas y despliegue

| Rama | Contenido | Plataforma | Dirección pública |
| --- | --- | --- | --- |
| `main` | README, scripts SQL, Postman, evidencias | No se despliega | - |
| `srv-autenticacion` | Microservicio de autenticación | Render | https://srv-autenticacion-9o45.onrender.com |
| `srv-gestion` | Microservicio de gestión de personal | Render | https://srv-gestion-46tc.onrender.com |
| `srv-reportes` | Microservicio de reportes | Render | https://srv-reportes-8irv.onrender.com |

Las ramas de servicio no se fusionan entre sí ni en `main`.

## Base de datos (Supabase)

1. Cree un proyecto en Supabase.
2. En el editor SQL ejecute `parametrization/01_authentication.sql`, `parametrization/02_personal_management.sql` y, si quiere datos de ejemplo, `parametrization/03_datos_ejemplo.sql`.
3. En *Connect* copie la cadena del pooler (host `aws-0-...pooler.supabase.com`, usuario `postgres.[ref]`). Render: modo *session*, puerto 5432.

## Instalación local

Requiere Node.js 20.12 o superior. En cada rama de servicio:

```
git checkout srv-autenticacion
cp .env.example .env
npm install
npm start
```

Puertos locales: autenticación 3001, gestión 3000, reportes 3002. Para una base PostgreSQL local use `DB_SSL=false` en el `.env`.

## Despliegue en Render

Un *Web Service* por servicio: repositorio de Git, rama del servicio, *Build Command* `npm install`, *Start Command* `npm start`. Las variables de entorno se cargan en el panel de Render. `GET /` en cada servicio responde que está activo. El plan gratuito se suspende tras 15 minutos sin tráfico (tarda cerca de un minuto en despertar): abra cada dirección antes de la revisión.

## Variables de entorno

| Variable | Servicios | Descripción |
| --- | --- | --- |
| `PORT` | todos | Puerto (Render lo asigna) |
| `JWT_SECRET` | todos | Mismo valor en los tres |
| `JWT_EXPIRES` | autenticación | Duración del token (por defecto `1h`) |
| `DATABASE_URL`, `DB_SSL` | autenticación, gestión | Cadena del pooler de Supabase |
| `CORS_ORIGIN` | todos | Origen permitido (`*` por defecto) |
| `APP_REDIRECT_URL` | autenticación | Dirección a la que vuelve OAuth con `?codigo=...` |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | autenticación | EmailJS |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | autenticación | OAuth Google |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_REDIRECT_URI` | autenticación | OAuth Facebook |
| `GESTION_URL`, `GESTION_TIMEOUT_MS` | reportes | Dirección pública de gestión y tiempo de espera |

## Configuración de proveedores

**Google.** En Google Cloud Console cree credenciales *ID de cliente OAuth* (aplicación web). En *URI de redireccionamiento autorizados* agregue `https://URL-AUTENTICACION/api/auth/google/callback` (igual a `GOOGLE_REDIRECT_URI`). Agregue su correo como usuario de prueba.

**Facebook.** Está implementado en el código (`src/strategies/facebook.js`), pero no se configuró ni se probó en el despliegue. En Meta for Developers cree una aplicación con *Inicio de sesión con Facebook*. En *URI de redireccionamiento de OAuth válidos* agregue `https://URL-AUTENTICACION/api/auth/facebook/callback`. En modo desarrollo solo ingresan cuentas con un rol en la aplicación.

**EmailJS.** Conecte un servicio de correo (por ejemplo Gmail) y cree una plantilla. En *To Email* ponga `{{to_email}}` y en el cuerpo use `{{nombre}}` y `{{codigo}}` (el código vence en 15 minutos). En *Account → Security* active las peticiones de aplicaciones que no son un navegador. El plan gratuito permite 200 envíos al mes.

**Flujo OAuth.** `GET /api/auth/google` redirige a Google con un `state` guardado en la base de datos. En el *callback* se valida el `state`, se cambia el código por el perfil, se crea o vincula la cuenta (una sola por correo) y se redirige a `APP_REDIRECT_URL?codigo=...`. El cliente cambia ese código de un solo uso (vence en 5 minutos) en `POST /api/auth/oauth/token`. El JWT nunca viaja en la URL. En la entrega `APP_REDIRECT_URL` apunta a `/api/auth/oauth/resultado`; para la revisión con la app se cambia al enlace profundo (por ejemplo `miapp://auth`).

## Endpoints

Formato de error en los tres servicios: `{ "error": "mensaje", "detalles": [] }`. Sesión por encabezado `Authorization: Bearer <token>`.

### Autenticación

| Método y ruta | Entrada | Resultado |
| --- | --- | --- |
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | 201; 400 datos inválidos; 409 correo repetido |
| `POST /api/auth/verificar` | `correo`, `codigo` | 200; 400 inválido, usado o vencido (máx. 5 intentos) |
| `POST /api/auth/reenviar-verificacion` | `correo` | 200 |
| `POST /api/auth/login` | `correo`, `password` | 200 con token; 401; 403 sin verificar |
| `GET /api/auth/google` y `/google/callback` | - | Redirecciones OAuth |
| `GET /api/auth/facebook` y `/facebook/callback` | - | Redirecciones OAuth |
| `POST /api/auth/oauth/token` | `codigo` | 200 con token; 401 |
| `GET /api/auth/oauth/resultado` | `codigo` (query) | 200 muestra el código |
| `GET /api/auth/perfil` | Token | 200 |

### Gestión de personal (todas exigen token)

| Recurso | Endpoints |
| --- | --- |
| Personas | `GET /api/usuarios`, `GET /api/usuarios/completo`, `GET /api/usuarios/:id`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos`, `GET /api/telefonos/usuario/:usuarioId`, `POST`, `PUT /:id`, `DELETE /:id` |
| Redes sociales | `GET /api/redes-sociales`, `POST`, `PUT /:id`, `DELETE /:id` |
| Perfiles sociales | `GET /api/perfiles-sociales`, `GET /api/perfiles-sociales/usuario/:usuarioId`, `POST`, `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Cuerpos: persona `{nombre, apellido, fechaNacimiento (AAAA-MM-DD), ciudad}`; teléfono `{numero, tipo (Celular|Fijo|Trabajo|Otro), activo, usuarioId}`; red `{nombre}`; perfil `{redSocialId, usuarioId, urlPerfil}`. El borrado de personas es lógico, la edad se calcula en el servidor y los conflictos devuelven 409.

### Reportes

| Método y ruta | Resultado |
| --- | --- |
| `GET /api/reportes/personas` | PDF (`reporte_personas_AAAA-MM-DD.pdf`); 401 sin token; 502/503 si gestión no responde |

`GET /api/usuarios/completo` entrega las personas activas con sus teléfonos y perfiles en una sola respuesta; reportes lo consume por HTTPS reenviando el token.

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
| --- | --- | --- | --- |
| Strategy | autenticación: `src/strategies/correo.js`, `google.js`, `facebook.js` | Tres formas de autenticar con la misma interfaz `autenticar()` | Agregar un método nuevo no cambia el servicio de ingreso |
| Factory Method | autenticación: `src/strategies/fabrica.js` | Elegir la estrategia según el método pedido | Un solo lugar decide qué clase crear |
| Observer | autenticación: `src/eventos.js`, `src/services/correo.js` | Enviar el correo al registrarse o reenviar sin acoplar el servicio de cuentas a EmailJS | `cuentas.js` notifica `verificacion_solicitada` y `correo.js` está suscrito; si falla el envío la cuenta igual queda creada |
| Singleton | autenticación y gestión: `src/config/db.js` | Una sola conexión (pool) compartida | Evita abrir conexiones de más en Supabase |
| Repository | autenticación: `src/repositories/cuentas.js`; gestión: `src/repositories/repositorio.js` | Aislar todo el SQL | Controladores y servicios no contienen SQL y los modelos no conocen `req` ni `res` |
| Facade | reportes: `src/services/reportes.js` | Un único `generarReporte()` que consulta y dibuja | El controlador no conoce los pasos internos |
| Decorator | reportes: `src/services/decoradores.js` | Reintentar la llamada a gestión (Render tarda en despertar) | `conReintentos()` envuelve la función sin modificarla |

## Paquete para el PDF

Se usa **pdfkit**, declarado en `dependencies` de la rama `srv-reportes`. Instalación: `npm install pdfkit`.

## Pruebas

Importe `postman/gestion_personal.postman_collection.json` en Postman, cambie las variables `auth_url`, `gestion_url` y `reportes_url` por las direcciones desplegadas, y ejecute las carpetas en orden. Incluye casos correctos y de error. Las capturas van en `docs/evidencias/` y el PDF de ejemplo está en `docs/reporte_ejemplo.pdf`.
