# API REST — EduInclusiva

- **URL base:** `http://localhost:3000/api` (en Render: `https://<servicio>.onrender.com/api`).
- **Formato:** todas las respuestas son JSON.
- **Autenticación:** las rutas protegidas exigen la cabecera `Authorization: Bearer <token>`.

**Formato de error:**

```json
{ "mensaje": "Texto claro para mostrar al usuario", "campo": "hora" }
```

`campo` solo aparece cuando el error corresponde a un dato del formulario. En los errores de validación (400) también llega `errores: [{ campo, mensaje }]`.

| Código | Cuándo |
|---|---|
| 200 OK | Consulta o modificación correcta |
| 201 Created | Recurso creado (registro, horario, tutoría, mensaje) |
| 204 No Content | Eliminación correcta |
| 400 Bad Request | Datos inválidos (validación con zod) o regla de negocio (fecha pasada) |
| 401 Unauthorized | Sin token, token inválido o expirado, credenciales inválidas, cuenta suspendida |
| 403 Forbidden | Autenticado, pero sin el rol o sin ser dueño del recurso |
| 404 Not Found | Recurso inexistente o id mal formado; ruta inexistente |
| 409 Conflict | Correo repetido, horario repetido, horario ya reservado |
| 429 Too Many Requests | Demasiados intentos de inicio de sesión |
| 500 | Error inesperado del servidor (se registra sin datos sensibles) |

---

## Autenticación

| Método | Ruta | Autenticación | Roles |
|---|---|---|---|
| POST | `/auth/registro` | No | — |
| POST | `/auth/login` | No | — |
| GET | `/auth/perfil` | Sí | todos |
| PUT | `/auth/password` | Sí | todos |
| GET | `/auth/config` | No | — |
| GET | `/auth/google`, `/auth/google/callback` | No | — (solo si Google está configurado) |

**POST `/api/auth/registro`**

```json
// Petición
{ "nombre": "Laura Ríos", "email": "laura@correo.com", "password": "Clave1234", "rol": "tutor" }

// 201 Created
{
  "usuario": { "id": "6b01…", "nombre": "Laura Ríos", "email": "laura@correo.com", "rol": "tutor", "estado": "activo",
               "perfil": { "nivel": "", "materias": "", "bio": "", "accesibilidad": [], "accOtro": "" }, "conGoogle": false },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
}
// 400 si rol = "admin" o la contraseña es débil · 409 si el correo ya existe
```

**POST `/api/auth/login`**

```json
// Petición
{ "email": "ana@eduinclusiva.co", "password": "Demo1234" }
// 200 OK → { "usuario": { … }, "token": "eyJ…" }
// 401 → { "mensaje": "Credenciales inválidas" }   (no dice si falló el correo o la contraseña)
// 403 → cuenta suspendida · 429 → demasiados intentos
```

**GET `/api/auth/perfil`**

```bash
curl http://localhost:3000/api/auth/perfil -H "Authorization: Bearer $TOKEN"
# 200 → datos de la cuenta · 401 → "Token no proporcionado" | "Token inválido" | "Token expirado"
```

**Cerrar sesión (B4):** la API es sin estado (*stateless*): el cliente descarta el token y las peticiones siguientes ya no se autentican.

---

## Entidad principal: Horarios de tutoría (CRUD A1–A5)

| ID | Método | Ruta | Autenticación | Roles | Respuesta |
|---|---|---|---|---|---|
| A1 | GET | `/horarios/disponibles` | Sí | todos | 200: lista |
| A1 | GET | `/horarios/mios` | Sí | tutor | 200: lista con el estudiante si está reservado |
| A2 | GET | `/horarios/:id` | Sí | todos (ver matriz) | 200 · 404 |
| A3 | POST | `/horarios` | Sí | tutor | 201 · 400 · 409 |
| A4 | PUT | `/horarios/:id` | Sí | tutor dueño | 200 · 400 · 403 · 404 · 409 |
| A5 | DELETE | `/horarios/:id` | Sí | tutor dueño | 204 · 403 · 404 · 409 |

**PUT y no PATCH:** se envía el horario completo (materia, fecha, hora, duración, modalidad), que reemplaza los datos anteriores. Las acciones de cambio de estado de una tutoría usan PATCH porque modifican un solo campo.

**GET `/api/horarios/disponibles`**

```json
// 200 OK
[
  { "id": "6b02…", "materia": "Matemáticas básicas", "fecha": "2026-11-30", "hora": "16:00", "duracion": 60,
    "modalidad": "Virtual", "estado": "disponible", "tutor": { "id": "6b01…", "nombre": "Carlos Mendoza" } }
]
```

**GET `/api/horarios/:id`**

```json
// 200 OK
{ "id": "6b02…", "materia": "Matemáticas básicas", "fecha": "2026-11-30", "hora": "16:00", "duracion": 60,
  "modalidad": "Virtual", "estado": "disponible", "tutor": { "id": "6b01…", "nombre": "Carlos Mendoza" }, "estudiante": null }
// 404 → { "mensaje": "Horario no encontrado" }   (también si el id está mal formado, p. ej. /horarios/abc)
```

**POST `/api/horarios`** (tutor)

```json
// Petición
{ "materia": "Química", "fecha": "2026-12-02", "hora": "08:00", "duracion": 60, "modalidad": "Virtual" }
// 201 Created → { "id": "6b03…", "materia": "Química", …, "estado": "disponible", "estudiante": null }
// 400 → { "mensaje": "La fecha no puede ser anterior a hoy.", "campo": "fecha" }
// 403 si quien llama es estudiante · 409 → { "mensaje": "Ya publicaste un horario en esa fecha y hora.", "campo": "hora" }
```

**PUT `/api/horarios/:id`** (tutor dueño)

```json
// Petición
{ "materia": "Álgebra", "fecha": "2026-12-03", "hora": "07:30", "duracion": 90, "modalidad": "Presencial" }
// 200 OK → horario actualizado
// 403 → { "mensaje": "No puede modificar horarios de otros tutores" }
// 409 → { "mensaje": "No se puede modificar: un estudiante ya reservó este horario." }
```

**DELETE `/api/horarios/:id`** (tutor dueño)

```
204 No Content
403 → { "mensaje": "No puede eliminar horarios de otros tutores" }
409 → { "mensaje": "No se pudo eliminar: un estudiante ya reservó ese horario." }
```

---

## Tutorías

| Método | Ruta | Autenticación | Roles |
|---|---|---|---|
| GET | `/tutorias` | Sí | todos (cada quien las suyas; admin todas) |
| POST | `/tutorias` | Sí | estudiante |
| PATCH | `/tutorias/:id/cancelar` | Sí | participante o admin |
| PATCH | `/tutorias/:id/realizada` | Sí | tutor de la tutoría o admin |

```json
// POST /api/tutorias
{ "horarioId": "6b02…" }
// 201 → { "id": "6b04…", "materia": "Matemáticas básicas", "fecha": "2026-11-30", "hora": "16:00", "estado": "agendada",
//         "pasada": false, "tutor": { "id": "…", "nombre": "Carlos Mendoza" }, "estudiante": { "id": "…", "nombre": "Ana María Gómez" } }
// 409 → { "mensaje": "Ese horario ya no está disponible: otro estudiante lo reservó o el tutor lo eliminó." }
```

## Usuarios, mensajes y administración

| Método | Ruta | Autenticación | Roles |
|---|---|---|---|
| GET | `/usuarios?q=&rol=` | Sí | todos |
| GET | `/usuarios/:id` | Sí | todos (datos privados solo admin o tutores del estudiante) |
| PUT | `/usuarios/me` | Sí | todos |
| GET | `/mensajes/contactos` | Sí | todos |
| GET | `/mensajes/:usuarioId?despues=<ISO>` | Sí | todos (solo sus conversaciones) |
| POST | `/mensajes` | Sí | todos |
| GET | `/admin/estadisticas` | Sí | admin |
| GET | `/admin/usuarios` | Sí | admin |
| PATCH | `/admin/usuarios/:id/estado` | Sí | admin |
| GET | `/salud` | No | — |

```json
// PATCH /api/admin/usuarios/:id/estado
{ "estado": "suspendido" }
// 200 → { "id": "…", "nombre": "Juan Pérez", "email": "juan@eduinclusiva.co", "rol": "estudiante", "estado": "suspendido" }
// 403 si quien llama no es admin · 400 si intenta suspender su propia cuenta
```

## Probar rápido con curl

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"carlos@eduinclusiva.co","password":"Demo1234"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")

curl -i http://localhost:3000/api/horarios/mios                                         # 401
curl -i http://localhost:3000/api/admin/usuarios -H "Authorization: Bearer $TOKEN"       # 403 (Carlos es tutor)
curl -i -X POST http://localhost:3000/api/horarios -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"materia":"Química","fecha":"2026-12-02","hora":"08:00","duracion":60,"modalidad":"Virtual"}'  # 201
```
