# Guía paso a paso (lo que le toca hacer a usted)

Todo el código ya está hecho y probado en local. Esta guía son solo los pasos que requieren sus cuentas. Haga una sección a la vez, en orden.

## 1. Subir el repositorio a GitHub

1. Cree en GitHub un repositorio **vacío** (sin README) y copie su dirección.
2. En la carpeta `repo` (la que salió del zip):

```
git config user.email "SU_CORREO@ejemplo.com"
git remote add origin https://github.com/SU_USUARIO/SU_REPO.git
git push -u origin --all
```

3. Si el repositorio es privado, agregue al instructor como colaborador (Settings > Collaborators).
4. En GitHub, deje `main` como rama por defecto.

## 2. Supabase (base de datos)

1. Cree un proyecto en https://supabase.com y guarde la clave de la base de datos.
2. Abra *SQL Editor*, pegue y ejecute, en este orden, el contenido de:
   - `parametrization/01_authentication.sql`
   - `parametrization/02_personal_management.sql`
   - `parametrization/03_datos_ejemplo.sql` (opcional, datos ficticios)
3. Pulse *Connect* y copie la cadena del **Session pooler** (puerto 5432). Queda así:
   `postgresql://postgres.[ref]:[CLAVE]@aws-0-[region].pooler.supabase.com:5432/postgres`
   Si la clave tiene caracteres especiales (`@`, `#`, `/`), reemplácelos por su código (por ejemplo `@` por `%40`).
4. No cree tablas en el esquema `public`.

## 3. Secreto del JWT

Genere un valor y úselo **igual** en los tres servicios:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. EmailJS

1. Cree cuenta en https://www.emailjs.com y en *Email Services* conecte su Gmail. Copie el **Service ID**.
2. En *Email Templates* cree una plantilla:
   - *To Email*: `{{to_email}}`
   - *Subject*: `Tu código de verificación`
   - Contenido: pegue `docs/plantilla_emailjs.html` (modo código/HTML). Copie el **Template ID**.
3. En *Account > General* copie la **Public Key** y la **Private Key**.
4. En *Account > Security* active las peticiones de aplicaciones que no son un navegador.

## 5. Desplegar en Render (los tres servicios)

Opción rápida con el archivo `render.yaml` de `main`:

1. En https://render.com: *New > Blueprint*, conecte su repositorio de GitHub y elija `main`. Render crea los tres servicios, cada uno desde su rama.
2. Render le pedirá las variables sin valor. Llénelas así:

| Variable | Autenticación | Gestión | Reportes |
| --- | --- | --- | --- |
| `JWT_SECRET` | el del paso 3 | el del paso 3 | el del paso 3 |
| `DATABASE_URL` | cadena del paso 2 | cadena del paso 2 | no aplica |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | del paso 4 | no aplica | no aplica |
| `GESTION_URL` | no aplica | no aplica | dirección pública de `srv-gestion` (ver abajo) |
| Resto (Google, Facebook, `APP_REDIRECT_URL`) | déjelas con cualquier texto por ahora (paso 6) | no aplica | no aplica |

3. Cuando Render termine, anote las tres direcciones (`https://....onrender.com`). Después de crear los servicios, vaya a `srv-reportes` > *Environment* y ponga en `GESTION_URL` la dirección de `srv-gestion` (sin barra final).

Si el Blueprint no le funciona, cree a mano un *Web Service* por rama (`srv-autenticacion`, `srv-gestion`, `srv-reportes`) con *Build Command* `npm install`, *Start Command* `npm start` y las mismas variables.

Compruebe abriendo cada dirección: debe mostrar `{"servicio":...,"estado":"activo"}`.

## 6. Google y Facebook

Use la dirección pública de `srv-autenticacion` (llámela `URL_AUTH`).

**Google** (https://console.cloud.google.com):
1. *APIs y servicios > Pantalla de consentimiento de OAuth*: tipo Externo, agregue su correo como usuario de prueba.
2. *Credenciales > Crear credenciales > ID de cliente OAuth*, tipo *Aplicación web*.
3. En *URI de redireccionamiento autorizados* ponga `URL_AUTH/api/auth/google/callback`.
4. En Render (`srv-autenticacion`): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REDIRECT_URI=URL_AUTH/api/auth/google/callback`.

**Facebook** (https://developers.facebook.com):
1. *Crear app* con el caso de uso *Autenticar y solicitar datos de usuarios con el inicio de sesión con Facebook*.
2. En *Inicio de sesión con Facebook > Configuración*, en *URI de redireccionamiento de OAuth válidos* ponga `URL_AUTH/api/auth/facebook/callback`.
3. En Render: `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` y `FACEBOOK_REDIRECT_URI=URL_AUTH/api/auth/facebook/callback`.
4. Mientras la app esté en modo desarrollo, solo entran cuentas con rol en la app (agregue la suya en *Roles*).

**Retorno de OAuth**: en Render ponga `APP_REDIRECT_URL=URL_AUTH/api/auth/oauth/resultado`.

Para probar, abra `URL_AUTH/api/auth/google` en el navegador: tras aceptar, llegará a una página con un código. Cámbielo en Postman con `POST /api/auth/oauth/token`. Lo mismo con `/api/auth/facebook`.

## 7. Cuenta de prueba verificada

1. En Postman importe `postman/gestion_personal.postman_collection.json` y cambie las variables `auth_url`, `gestion_url`, `reportes_url` por las direcciones de Render.
2. Cambie `correo_prueba` por un correo real suyo y ejecute *Registro correcto*. Llegará el código por correo.
3. Ejecute *Verificar con el código del correo* (cambie `CODIGO_DEL_CORREO` por el código recibido).
4. Entregue ese correo y la contraseña `Clave1234` al instructor por un medio privado (no en el repositorio).

## 8. Prueba automática y PDF de ejemplo

Con la cuenta del paso 7 (use Node 20 o superior):

```
node scripts/probar_despliegue.js URL_AUTH URL_GESTION URL_REPORTES su_correo@ejemplo.com Clave1234
```

Debe terminar con `Todo correcto.` y reemplaza `docs/reporte_ejemplo.pdf` con el PDF generado por el sistema desplegado.

## 9. Evidencias y entrega final

1. Tome las capturas listadas en `docs/evidencias/LEEME.md` y guárdelas en esa carpeta (sin claves visibles).
2. En `README.md` reemplace los `https://COMPLETAR.onrender.com` por sus direcciones.
3. Suba los cambios (desde la rama `main`):

```
git checkout main
git add -A
git commit -m "Evidencias, direcciones desplegadas y PDF de ejemplo"
git push
```

4. Envíe al instructor: enlace del repositorio, las tres direcciones y la cuenta de prueba.

## 10. Antes de la revisión en clase

- Abra las tres direcciones para despertar los servicios (el plan gratis tarda cerca de un minuto).
- Compruebe que el proyecto de Supabase no esté pausado.
- Cambie `APP_REDIRECT_URL` al enlace profundo de la app de React Native.
- Tenga a mano sus cuentas de Google, Facebook y correo.
