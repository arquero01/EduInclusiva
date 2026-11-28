# Lista de características (FDD) — EduInclusiva

Plantilla FDD: **<acción> <resultado> <objeto>**. Entidad principal del CRUD: **Horario de tutoría** (la oferta de tutoría que publica un tutor).

**Integrantes:**
- **WM:** William Andrés Maltes León (`arquero01`)
- **JM:** Juan Marmolejo (`juan-marmolejo`)
- **JR:** Juan Ruiz (`reuiz20041177`)

**Estado:** ✅ Terminada (con pruebas automáticas que la verifican).

## Conjunto A: Gestión de horarios de tutoría (CRUD)

| ID | Característica | Responsable | Estado | Endpoint | Código | Prueba |
|---|---|---|---|---|---|---|
| A1 | Listar los horarios de tutoría | WM | ✅ | `GET /api/horarios/disponibles`, `GET /api/horarios/mios` | `horarios.controller.js` → `disponibles`, `mios`; vistas *Agendar* y *Mi disponibilidad* | `autorizacion.test.js` › A1 |
| A2 | Consultar el detalle de un horario de tutoría | WM | ✅ | `GET /api/horarios/:id` | `horarios.controller.js` → `detalle`; `app.js` → `agendar()` | `autorizacion.test.js` › A2 |
| A3 | Crear un horario de tutoría | WM | ✅ | `POST /api/horarios` | `horarios.controller.js` → `crear`; formulario *Publicar un horario* | `autorizacion.test.js` › Roles |
| A4 | Modificar los datos de un horario de tutoría | WM | ✅ | `PUT /api/horarios/:id` | `horarios.controller.js` → `actualizar`; botón *Editar* | `autorizacion.test.js` › A4 |
| A5 | Eliminar un horario de tutoría | WM | ✅ | `DELETE /api/horarios/:id` | `horarios.controller.js` → `eliminar`; botón *Eliminar* | `autorizacion.test.js` › A5 |

## Conjunto B: Autenticación (JWT con usuario y contraseña)

| ID | Característica | Responsable | Estado | Endpoint | Código | Prueba |
|---|---|---|---|---|---|---|
| B1 | Registrar un usuario | JM | ✅ | `POST /api/auth/registro` | `auth.controller.js` → `registrar`; `models/Usuario.js` (hash bcrypt) | `auth.test.js` › Registro |
| B2 | Iniciar la sesión de un usuario | JM | ✅ | `POST /api/auth/login` | `auth.controller.js` → `login`; `utils/jwt.js` | `auth.test.js` › Inicio de sesión |
| B3 | Consultar el perfil del usuario autenticado | JM | ✅ | `GET /api/auth/perfil` | `auth.middleware.js` → `verificarToken` | `auth.test.js` › Ruta protegida |
| B4 | Cerrar la sesión de un usuario | JM | ✅ | (cliente) | `app.js` → botón *Cerrar sesión*: descarta el token de `sessionStorage`; la API es sin estado | `pruebas_funcionales.py` |

## Conjunto C: Autorización

| ID | Característica | Responsable | Estado | Dónde | Prueba |
|---|---|---|---|---|---|
| C1 | Restringir la creación, modificación y eliminación de horarios a los tutores | JR | ✅ | `horarios.routes.js` → `permitirRoles('tutor')` | `autorizacion.test.js` › Roles y A4 |
| C2 | Restringir a cada usuario el acceso a sus propios recursos | JR | ✅ | Controladores: horarios (solo el dueño los edita o elimina), tutorías (solo sus participantes), mensajes, datos de accesibilidad | `autorizacion.test.js` › Propiedad del recurso |
| C3 | Adaptar las opciones de la interfaz según el rol del usuario | JR | ✅ | `app.js` → `actualizarInterfaz()` (`data-visible` en el menú) y `puedeVer()` | `pruebas_funcionales.py`, `auditoria_axe.py` |

## Características adicionales

| ID | Característica | Responsable | Estado |
|---|---|---|---|
| D1 | Agendar una tutoría en un horario disponible (reserva atómica) | WM | ✅ |
| D2 | Cancelar una tutoría agendada | WM | ✅ |
| D3 | Registrar una tutoría como realizada | WM | ✅ |
| D4 | Consultar el historial de tutorías | JR | ✅ |
| D5 | Enviar y recibir mensajes internos | JR | ✅ |
| D6 | Buscar usuarios por nombre o materia | JR | ✅ |
| D7 | Editar el perfil académico | JM | ✅ |
| D8 | Cambiar la contraseña | JM | ✅ |
| D9 | Suspender y reactivar usuarios (administración) | JM | ✅ |
| D10 | Iniciar sesión con Google (OAuth 2.0, opcional) | JM | ✅ (requiere credenciales de Google) |
| D11 | Ajustar la visualización: tamaño de texto, alto contraste, movimiento reducido | WM | ✅ |
| D12 | Cumplir los principios Perceptible y Operable de WCAG 2.2 | Equipo | ✅ |

## Reparto del trabajo

El trabajo se repartió de forma **equitativa** entre los tres integrantes. Cada uno lideró un conjunto de características:
- William: Conjunto A y accesibilidad;
- Juan Marmolejo: Conjunto B e integración del backend;
- Juan Ruiz: Conjunto C, vistas del cliente y pruebas.

Los tres trabajamos en el front-end y en el back-end, revisamos el trabajo de los demás y podemos explicar cualquier parte del sistema.
