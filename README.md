# EduInclusiva — Plataforma de Educación Inclusiva Comunitaria

**ODS:** 4 (Educación de calidad) y 10 (Reducción de las desigualdades): igualdad y acceso a la educación.

Plataforma web que conecta estudiantes con tutores voluntarios para agendar tutorías accesibles. Consta de:

- **`frontend/`**: cliente web accesible (HTML, CSS y JavaScript sin librerías) que cumple los principios **Perceptible** y **Operable** de WCAG 2.2.
- **`backend/`**: API REST con **Node.js, Express y MongoDB (Mongoose)**, con **autenticación JWT**, **OAuth 2.0 con Google** (opcional) y **autorización por roles y por propiedad del recurso**. Sigue la guía del curso [`Auth_JWT_OAuth.md`](https://github.com/dfloaizab/WebProgramming/blob/main/2026B/Unidad%203/Auth_JWT_OAuth.md).

```
Navegador ──(HTML/CSS/JS)──┐
                           ▼
        backend/ (Express) ── sirve la página y la API /api/* ── MongoDB Atlas
                 ▲
   Authorization: Bearer <JWT> en cada petición
```

La misma API sirve la página, así que en producción hay **una sola URL** (sin problemas de CORS).

---

## Integrantes y roles

**Curso:** Programación Web, grupo POW03.

| Integrante | GitHub | Responsabilidad principal |
|---|---|---|
| William Andrés Maltes León | [`arquero01`](https://github.com/arquero01) | Gestión de horarios de tutoría (CRUD A1–A5), agendamiento y accesibilidad de la interfaz |
| Juan Marmolejo | [`juan-marmolejo`](https://github.com/juan-marmolejo) | Autenticación (B1–B4), integración del backend con MongoDB, perfil y administración de usuarios |
| Juan Ruiz | [`reuiz20041177`](https://github.com/reuiz20041177) | Autorización por roles (C1–C3), lógica de vistas del cliente, mensajería y pruebas funcionales |

**Reparto del trabajo:** el equipo se repartió el trabajo de forma **equitativa**. Cada integrante tuvo una responsabilidad principal, pero los tres trabajamos en el front-end y en el back-end, revisamos el código de los demás y conocemos el sistema completo. El detalle por característica está en [`docs/lista-de-caracteristicas.md`](docs/lista-de-caracteristicas.md).

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Front-end | HTML5 semántico, CSS3 (diseño responsivo propio, sin frameworks), JavaScript con `fetch` asíncrono |
| Back-end | Node.js 20+, Express 5, respuestas JSON |
| Base de datos | MongoDB Atlas con Mongoose |
| Autenticación | JWT (`jsonwebtoken`, HS256) con usuario y contraseña; contraseñas con `bcryptjs`. OAuth 2.0 con Google (Passport), opcional |
| Seguridad | `helmet`, `cors`, `express-rate-limit`, validación con `zod`, variables de entorno con `dotenv` |
| Pruebas | `jest` + `supertest` (API); Playwright + `axe-core` (accesibilidad y flujos) |

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/lista-de-caracteristicas.md`](docs/lista-de-caracteristicas.md) | Lista FDD: identificador, nombre, conjunto, responsable, estado y trazabilidad al código |
| [`docs/modelo-general.md`](docs/modelo-general.md) | Diagrama entidad-relación (Usuario, Horario, Tutoría, Mensaje) |
| [`docs/roles-y-permisos.md`](docs/roles-y-permisos.md) | Matriz de roles por operación y dónde se aplica en el código |
| [`docs/api.md`](docs/api.md) | Endpoints con método, ruta, autenticación, roles y ejemplos de petición y respuesta |
| [`CAMBIOS.md`](CAMBIOS.md) | Bitácora de versiones y decisiones |

---

## Cómo ejecutarla en su computador o en Codespaces

Requisitos: **Node.js 20 o superior** y una base de datos **MongoDB** (recomendado: el clúster gratuito de MongoDB Atlas que ya usan en el curso).

```bash
cd backend
cp .env.example .env        # luego edite .env: MONGODB_URI y JWT_SECRET
npm install
npm run dev                 # o: npm start
```

Abra **http://localhost:3000**. Si la base de datos está vacía, se cargan automáticamente las cuentas de demostración.

Para generar un `JWT_SECRET` robusto:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**¿En Windows con PowerShell?** Use `Copy-Item .env.example .env` en lugar de `cp`, y `npm.cmd install` / `npm.cmd run dev` si PowerShell bloquea `npm`. En Git Bash funcionan los comandos de arriba tal cual.

**¿Usan Live Server?** También funciona: abra `frontend/index.html` con Live Server (puerto 5500) y deje la API corriendo en el puerto 3000. La página detecta el puerto 5500 y llama a `http://localhost:3000/api`. El origen ya está permitido en `CLIENT_URL`.

### Cuentas de demostración (contraseña: `Demo1234`)

| Rol | Correo |
|---|---|
| Estudiante | `ana@eduinclusiva.co` |
| Tutor | `carlos@eduinclusiva.co` |
| Administrador | `admin@eduinclusiva.co` |

Para borrar todo y volver a cargarlas: `npm run seed` (dentro de `backend/`).

### Cómo se crea el primer administrador

El rol `admin` **nunca** se acepta en el registro: la API responde 400 si alguien lo envía. El primer administrador (`admin@eduinclusiva.co`) lo crea automáticamente el script de semilla (`backend/src/utils/seed.js`) cuando la base de datos está vacía, o al ejecutar `npm run seed`.

Para convertir en administrador a otra cuenta, edite su documento en MongoDB Atlas (*Browse Collections → usuarios*) y cambie `rol` a `"admin"`. Como la API lee el rol desde la base de datos en cada petición, el cambio aplica de inmediato.

---

## Autenticación accesible (WCAG 2.2, criterio 3.3.8)

- El inicio de sesión usa correo y contraseña, sin CAPTCHA ni pruebas de memoria o reconocimiento.
- Los campos usan `autocomplete="email"`, `current-password` y `new-password`. No se bloquea pegar ni usar gestores de contraseñas.
- Los botones **Mostrar contraseña** permiten revisar lo escrito y comunican su estado con `aria-pressed`.
- El formulario explica que se puede pegar o autocompletar la contraseña. Los errores se anuncian y quedan asociados a su campo.
- El servidor guarda las contraseñas con bcrypt, entrega JWT de duración limitada, limita los intentos de inicio de sesión y protege las rutas según el rol.

---

## Funcionalidades del MVP

| # | Funcionalidad | Dónde está |
|---|---|---|
| 1 | Registro e inicio de sesión (estudiantes y tutores) | **Ingresar o registrarse**: correo y contraseña con JWT, o **Continuar con Google** |
| 2 | Creación y edición de perfil académico | **Mi perfil académico**: nivel, materias, biografía, necesidades de accesibilidad y **cambio de contraseña** |
| 3 | Publicación de disponibilidad horaria (**CRUD de la entidad principal**) | **Mi disponibilidad** (tutor): publicar, editar y eliminar horarios; el estudiante los lista y consulta su detalle al agendar |
| 4 | Sistema básico de agendamiento de tutorías | **Agendar tutoría** (estudiante): filtros, confirmación y cancelación |
| 5 | Sistema de mensajería interna simple | **Mensajes**: los mensajes nuevos llegan solos mientras la conversación está abierta |
| 6 | Panel administrativo para gestión de usuarios | **Panel administrativo**: estadísticas, búsqueda, filtro por rol, suspender y reactivar |
| 7 | Historial de tutorías realizadas | **Historial de tutorías**: resumen, filtro por estado y "Marcar realizada" |
| + | Búsqueda de usuarios | **Buscar usuarios**: por nombre o materia, sin importar tildes; perfil con horarios para agendar y botón para enviar mensaje |

El menú muestra solo las vistas de cada rol, pero **quien decide es la API**: aunque alguien modifique la página, el servidor responde 401 o 403.

---

## Autenticación y autorización (según la guía del curso)

### Cómo funciona

1. `POST /api/auth/login` verifica el correo y la contraseña con **bcrypt** y responde un **JWT firmado (HS256)** con `sub` (id) y `rol`. Expira en `JWT_EXPIRES_IN` (1 hora por defecto).
2. La página guarda el token en `sessionStorage`: cada pestaña tiene su sesión, y cerrar la pestaña la termina.
3. Cada petición lleva `Authorization: Bearer <token>`.
4. El middleware **`verificarToken`** valida firma, algoritmo y expiración. **`permitirRoles(...)`** autoriza por rol. Los controladores verifican la **propiedad del recurso**.
5. Si el token expira o es inválido, la API responde **401** y la página pide iniciar sesión de nuevo con un mensaje claro.

### Lista de la guía y dónde se cumple

| Requisito de la guía | Implementación |
|---|---|
| Contraseñas con hash (bcrypt), nunca en texto plano | `models/Usuario.js` (`pre('save')`, costo 10; `select: false`) |
| JWT con `sub` y `rol`, vida corta | `utils/jwt.js` (HS256, `JWT_EXPIRES_IN=1h`) |
| Middleware `verificarToken` (401) | `middlewares/auth.middleware.js` ("Token no proporcionado", "Token inválido", "Token expirado") |
| Middleware `permitirRoles` (403) | `middlewares/auth.middleware.js` y rutas: primero autenticar, después autorizar |
| Propiedad del recurso | Horarios (solo su tutor los elimina), tutorías (solo sus participantes las cancelan), mensajes (solo se leen los propios), necesidades de accesibilidad (solo las ven sus tutores y la administración) |
| No aceptar el rol libremente desde el registro | El esquema solo admite `estudiante` o `tutor`; **`admin` siempre se rechaza** (400). El primer administrador lo crea el *seed* |
| Mensaje genérico en el login | "Credenciales inválidas" sin decir qué falló |
| Límite de intentos de login y `helmet` | `middlewares/limites.js` (10 intentos fallidos cada 15 min) y `app.js` (CSP: solo scripts propios) |
| CORS restringido (no `*`) | `app.js`: solo los orígenes de `CLIENT_URL` |
| Validar y sanear entradas | `validaciones/esquemas.js` con **zod** |
| No registrar tokens ni contraseñas en logs | `middlewares/errores.js` registra solo método, ruta y mensaje |
| `.env` fuera del repositorio | `.gitignore` y `backend/.env.example` como plantilla |
| OAuth con Google (Authorization Code) | `config/passport.js`: crea o vincula el usuario (solo si el correo está verificado) y emite el **mismo JWT** |
| `state` contra CSRF en OAuth | Cookie `HttpOnly` + `SameSite=Lax` con un valor aleatorio que se compara al volver de Google |
| Token de Google en el fragmento `#` | El callback redirige a `/#token=...`; la página lo guarda y lo borra de la barra con `history.replaceState` |
| Ejercicio 2: cambio de contraseña | `PUT /api/auth/password` (exige la contraseña actual) y formulario en **Mi perfil** |
| Ejercicio 6: pruebas con jest y supertest | `backend/tests/` (39 pruebas: casos 401, 403 y 200, y el CRUD completo) |
| Ejercicio 7: cambio de rol con token vigente | `verificarToken` consulta el usuario en la base de datos: suspender o cambiar el rol **aplica de inmediato** |

### Endpoints

| Método y ruta | Anónimo | Estudiante | Tutor | Admin |
|---|---|---|---|---|
| `POST /api/auth/registro`, `POST /api/auth/login` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/auth/perfil`, `PUT /api/auth/password` | ❌ 401 | ✅ | ✅ | ✅ |
| `GET /api/auth/google` (si está configurado) | ✅ | ✅ | ✅ | ✅ |
| `GET /api/usuarios?q=&rol=`, `GET /api/usuarios/:id`, `PUT /api/usuarios/me` | ❌ 401 | ✅ | ✅ | ✅ |
| `GET /api/horarios/disponibles` (A1) | ❌ 401 | ✅ | ✅ | ✅ |
| `GET /api/horarios/:id` (A2) | ❌ 401 | ✅ si está disponible | ✅ | ✅ |
| `GET /api/horarios/mios`, `POST /api/horarios` | ❌ 401 | ❌ 403 | ✅ | ❌ 403 |
| `PUT /api/horarios/:id` (A4), `DELETE /api/horarios/:id` (A5) | ❌ 401 | ❌ 403 | ✅ solo los suyos | ❌ 403 |
| `GET /api/tutorias` | ❌ 401 | ✅ las suyas | ✅ las suyas | ✅ todas |
| `POST /api/tutorias` (agendar) | ❌ 401 | ✅ | ❌ 403 | ❌ 403 |
| `PATCH /api/tutorias/:id/cancelar` | ❌ 401 | ✅ si participa | ✅ si participa | ✅ |
| `PATCH /api/tutorias/:id/realizada` | ❌ 401 | ❌ 403 | ✅ si es su tutoría | ✅ |
| `GET /api/mensajes/contactos`, `GET /api/mensajes/:id`, `POST /api/mensajes` | ❌ 401 | ✅ | ✅ | ✅ |
| `GET /api/admin/estadisticas`, `GET /api/admin/usuarios`, `PATCH /api/admin/usuarios/:id/estado` | ❌ 401 | ❌ 403 | ❌ 403 | ✅ |

### Probar con `curl`

```bash
# Inicio de sesión (copie el token de la respuesta)
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ana@eduinclusiva.co","password":"Demo1234"}'

TOKEN="pegue_aqui_el_token"
curl -i http://localhost:3000/api/auth/perfil                                    # 401 sin token
curl -i http://localhost:3000/api/admin/usuarios -H "Authorization: Bearer $TOKEN" # 403 (Ana es estudiante)
curl http://localhost:3000/api/horarios/disponibles -H "Authorization: Bearer $TOKEN" # 200
```

### Activar "Continuar con Google" (opcional)

1. En [Google Cloud Console](https://console.cloud.google.com/) cree credenciales **OAuth, tipo Aplicación web**, como indica la sección 5.2 de la guía.
2. Agregue los **URI de redirección autorizados**:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://<su-servicio>.onrender.com/api/auth/google/callback` (cuando despliegue)
3. Complete `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_CALLBACK_URL` en `.env` (o en Render).

El botón aparece solo cuando el servidor tiene las credenciales configuradas. Mientras la app esté en modo de prueba en Google, agregue los correos del equipo como **usuarios de prueba**. Las cuentas nuevas creadas con Google empiezan como estudiantes.

---

## Despliegue recomendado: Render + MongoDB Atlas (ambos gratis)

| Pieza | Servicio | Por qué |
|---|---|---|
| API + página | **Render**, Web Service gratuito | Ejecuta Node.js sin tarjeta de crédito, da HTTPS y una URL `onrender.com`, y despliega solo con cada `git push` |
| Base de datos | **MongoDB Atlas**, clúster gratuito (512 MB) | Es la base de datos de la guía del curso. Es persistente y no expira |

### Pasos

1. **MongoDB Atlas**
   1. Cree un clúster gratuito.
   2. Cree un usuario de base de datos.
   3. En **Network Access** permita `0.0.0.0/0`, porque Render no tiene IP fija en el plan gratuito.
   4. Copie la cadena `mongodb+srv://...` y agregue `/eduinclusiva` antes del `?`.
2. **GitHub**: suba el repositorio con este contenido. El `.env` no se sube.
3. **Render**
   1. Entre a **New → Blueprint** y elija el repositorio `EduInclusiva`: Render lee `render.yaml`.
   2. Pegue `MONGODB_URI` cuando la pida. `JWT_SECRET` se genera solo.
   3. Si no usa Google, deje vacíos los campos de Google.
4. Abra la URL `https://<su-servicio>.onrender.com`. La primera vez se cargan las cuentas de demostración.

Si prefiere configurarlo a mano (**New → Web Service**):

| Campo | Valor |
|---|---|
| Build Command | `npm ci --omit=dev --prefix backend` |
| Start Command | `npm start --prefix backend` |
| Variables de entorno | Las mismas de `render.yaml` |

**Tenga en cuenta (plan gratuito):**
- **Pausa por inactividad:** el servicio se duerme tras 15 minutos sin visitas, y la primera visita después tarda cerca de un minuto. Abra la página unos minutos antes de presentarla.
- **Archivos:** el disco de Render se borra al reiniciar. Por eso los datos van en Atlas y nunca en archivos locales.

---

## Pruebas automáticas

```bash
# 1) API: 39 pruebas con jest + supertest (401/403/200, propiedad, reservas simultáneas, OAuth state...)
cd backend
npm test        # usa MONGODB_URI_TEST si existe; si no, levanta un MongoDB en memoria

# 2) Accesibilidad y flujos en el navegador (Python + Playwright + axe-core)
#    Con la API corriendo así:  PERMITIR_REINICIO_PRUEBAS=true LOGIN_RATE_LIMIT=10000 npm start
pip install playwright && playwright install chromium
cd pruebas && npm install && cd ..
python pruebas/auditoria_axe.py               # WCAG 2.2 A/AA con axe-core: 0 violaciones
python pruebas/orden_tabulacion.py            # orden lógico del tabulador en todas las vistas
python pruebas/enlaces_de_salto.py            # enlaces de salto y panel de ajustes
python pruebas/pruebas_funcionales.py         # teclado, foco, contraseña accesible, reflow a 320 px, menú móvil
python pruebas/pruebas_pestanas_y_busqueda.py # tutor/estudiante en pestañas, reservas simultáneas, sesión expirada
node pruebas/contraste.js                     # contraste de la paleta
```

| Prueba | Resultado |
|---|---|
| API con jest + supertest | 39 de 39 |
| axe-core en todas las vistas y roles, en modo normal y alto contraste | 0 violaciones |
| Extremo a extremo con la API real (pestañas, buscador, mensajes en vivo, suspensión, token inválido) | 24 de 24 |
| Teclado, foco, contraseña accesible, reflow y menú móvil | 35 de 35 |
| Orden de tabulación (18 recorridos: 9 vistas en computador y 9 en celular) | 18 de 18 |

---

## Estructura del proyecto

```
frontend/               Cliente web accesible
  index.html            Estructura semántica de todas las vistas
  css/styles.css        Estilos (contraste verificado, foco visible, diseño adaptable)
  js/app.js             Rutas, sesión con JWT, llamadas a la API
  img/                  Ilustración y favicon
backend/                API REST (estructura de la guía del curso)
  src/app.js            Express: helmet, CORS, límites, rutas, sirve frontend/
  src/server.js         Conexión a MongoDB y arranque
  src/config/           entorno (.env y zona horaria), db, passport (Google)
  src/controllers/      auth, usuarios, horarios, tutorias, mensajes, admin
  src/middlewares/      auth (verificarToken, permitirRoles), validar, limites, errores
  src/models/           Usuario, Horario, Tutoria, Mensaje (Mongoose)
  src/routes/           Rutas de cada recurso
  src/utils/            jwt, fechas, seed (datos de demostración)
  src/validaciones/     Esquemas zod
  tests/                Pruebas jest + supertest
  .env.example          Plantilla de variables de entorno
docs/                   Lista FDD, modelo general, roles y permisos, API
pruebas/                Pruebas de accesibilidad y extremo a extremo (Playwright)
render.yaml             Despliegue en Render
CAMBIOS.md              Historial de versiones
```

---

## Accesibilidad: principios cumplidos

### 1. PERCEPTIBLE

| Criterio WCAG 2.2 | Nivel | Cómo se cumple |
|---|---|---|
| 1.1.1 Contenido no textual | A | La ilustración tiene `alt` descriptivo. Los emojis decorativos tienen `aria-hidden="true"` para que el lector de pantalla no los lea. |
| 1.3.1 Información y relaciones | A | Regiones semánticas (`header`, `nav`, `main`, `footer`, `section`), jerarquía `h1 → h2 → h3`, tablas con `caption` y `th scope`, `fieldset/legend` en grupos de opciones, `label` asociado a cada campo. |
| 1.3.2 Secuencia significativa | A | El orden del HTML coincide con el orden visual, incluso en el diseño para celular. |
| 1.3.3 Características sensoriales | A | Las instrucciones no dependen de la forma, el color ni la posición. |
| 1.3.5 Propósito de los campos | AA | `autocomplete="name"`, `email`, `current-password` y `new-password`. |
| 1.4.1 Uso del color | A | Los estados ("Activo", "Cancelada", errores) usan icono y texto además del color; la vista actual del menú se marca con fondo, borde y negrita. |
| 1.4.3 Contraste mínimo | AA | Todo el texto supera 4.5:1 (la mayoría más de 7:1). Ver `pruebas/contraste.js`. |
| 1.4.4 Cambio de tamaño del texto | AA | Unidades `rem` y ajuste de **tamaño de texto** (normal, grande y muy grande) en el panel **Accesibilidad**. Funciona con zoom del 200 %. |
| 1.4.10 Reflow | AA | Diseño adaptable sin desplazamiento horizontal a 320 px. Las tablas se desplazan dentro de su propio contenedor. |
| 1.4.11 Contraste de componentes | AA | Bordes de campos con 4.8:1 e indicador de foco con más de 9:1. |
| 1.4.12 Espaciado del texto | AA | Interlineado de 1.6 y contenedores flexibles que no cortan el texto. |
| 1.4.13 Contenido con hover o foco | AA | El panel de ajustes solo se abre con un clic y se cierra con Escape o con el botón "Cerrar ajustes". |
| Extra | — | Modo **alto contraste** y soporte de *forced colors* de Windows. |

### 2. OPERABLE

| Criterio WCAG 2.2 | Nivel | Cómo se cumple |
|---|---|---|
| 2.1.1 Teclado | A | Todo se maneja con teclado: se usan `<a>` y `<button>` nativos (la lista de chats del código base usaba `div` con clic y no era accesible). |
| 2.1.2 Sin trampas para el foco | A | Escape cierra el menú, el panel de ajustes y los diálogos, y el foco vuelve al botón que los abrió. |
| 2.1.4 Atajos de teclado | A | El único atajo (Ctrl + Enter para enviar un mensaje) solo funciona dentro del cuadro de texto y lleva tecla modificadora. |
| 2.2.1 Tiempo ajustable | A | No hay límites de tiempo. Los mensajes de confirmación permanecen hasta que el usuario los cierra. |
| 2.3.1 / 2.3.3 Animaciones | A / AAA | No hay parpadeos. Se respeta `prefers-reduced-motion` y hay una opción manual para **reducir animaciones**. |
| 2.4.1 Evitar bloques | A | Dos enlaces de salto aparecen con los primeros Tab: **"Saltar al contenido principal"** y **"Saltar al menú de navegación"** (en celular este último abre el menú). |
| 2.4.2 Titulado de páginas | A | `document.title` cambia en cada vista ("Agendar una tutoría — EduInclusiva"). |
| 2.4.3 Orden del foco | A | El orden del tabulador sigue el orden visual: **enlaces de salto → encabezado (Accesibilidad, Cerrar sesión) → menú → contenido de la vista → pie de página**. No hay `tabindex` positivos. Las tablas y el chat solo son parada de Tab cuando tienen contenido que desplazar. Al cambiar de vista, el foco pasa al título `h1`; después de eliminar o agendar, pasa a un título cercano en vez de perderse. El panel de Accesibilidad se cierra cuando el foco sale de él. |
| 2.4.4 Propósito de los enlaces | A | Los botones repetidos tienen nombre completo para lectores de pantalla: "Agendar tutoría de Inglés con Sofía Restrepo, jueves…". |
| 2.4.6 Encabezados y etiquetas | AA | Títulos y etiquetas descriptivos en todas las vistas y formularios. |
| 2.4.7 Foco visible | AA | Contorno de 3 px más un halo amarillo, visible tanto en fondo claro como oscuro. |
| 2.4.11 Foco no oculto | AA | `scroll-margin` (calculado con la altura real del encabezado) evita que la barra superior fija tape el elemento enfocado. |
| 2.5.3 Etiqueta en el nombre | A | El nombre accesible empieza con el texto visible del botón ("Agendar…", "Cancelar…"). |
| 2.5.7 Movimientos de arrastre | AA | Ninguna función requiere arrastrar. |
| 2.5.8 Tamaño del objetivo | AA | Botones, enlaces del menú y opciones de al menos 44 × 44 px. |

### Además (avance de los principios Comprensible y Robusto)

`lang="es"`, mensajes de error claros con resumen enlazado, `aria-invalid` y `aria-describedby`, confirmación antes de acciones importantes, autenticación que permite pegar la contraseña y mostrarla, mensajes de estado con `role="status"`, conversación con `role="log"` y HTML válido. Para la próxima entrega se pueden documentar y completar formalmente.

---

### Prueba manual sugerida

1. Recarga la página y presiona **Tab**: debe aparecer "Saltar al contenido principal".
2. Navega por todo el sitio solo con **Tab, Shift + Tab, Enter, Espacio y Escape**.
3. Usa el zoom del navegador al **200 %** y reduce la ventana a un ancho de celular.
4. Activa **Accesibilidad → Alto contraste** y **Texto muy grande**.
5. Prueba con un lector de pantalla (NVDA en Windows o VoiceOver en Mac): al agendar debe anunciarse "Tutoría agendada…".
6. Ejecuta **Lighthouse** o **WAVE** desde el navegador.

---

## Limitaciones y próximos pasos

- **Token en `sessionStorage`:** es aceptable en un contexto académico, como dice la guía. En producción se prefiere una cookie `HttpOnly` + `Secure` + `SameSite` (ejercicio 4 de la guía).
- **Sin refresh tokens:** el token dura 1 hora y luego se pide iniciar sesión de nuevo (ejercicio 3).
- **Mensajería por consulta periódica:** se revisa cada 5 segundos, no en tiempo real con WebSockets.
- **Tutores registrados con Google:** el administrador aún no tiene una opción en el panel para cambiarles el rol; hoy se hace en la base de datos.
