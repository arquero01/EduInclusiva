# Roles y permisos — EduInclusiva

## Roles

| Rol | Quién es | Cómo se asigna |
|---|---|---|
| `estudiante` | Persona que busca y agenda tutorías | Lo elige al registrarse (es el valor por defecto); también lo reciben las cuentas nuevas de Google |
| `tutor` | Voluntario que publica horarios y da tutorías | Lo elige al registrarse |
| `admin` | Administración de la plataforma | **Nunca desde el registro** (la API rechaza `rol: "admin"` con 400). El primero lo crea el *seed* (`admin@eduinclusiva.co`); otros se asignan editando la base de datos |

## Matriz de permisos por operación

✅ permitido · ❌ denegado (entre paréntesis, el código HTTP)

| Operación | Anónimo | Estudiante | Tutor | Admin |
|---|---|---|---|---|
| Registrarse / iniciar sesión | ✅ | ✅ | ✅ | ✅ |
| Ver y editar su perfil, cambiar contraseña | ❌ (401) | ✅ | ✅ | ✅ |
| **A1** Listar horarios disponibles | ❌ (401) | ✅ | ✅ | ✅ |
| **A1** Listar sus propios horarios | ❌ (401) | ❌ (403) | ✅ | ❌ (403) |
| **A2** Ver el detalle de un horario | ❌ (401) | ✅ si está disponible | ✅ disponibles y los suyos | ✅ todos |
| **A3** Crear un horario | ❌ (401) | ❌ (403) | ✅ | ❌ (403) |
| **A4** Modificar un horario | ❌ (401) | ❌ (403) | ✅ solo los suyos y sin reservar (otro tutor: 403; reservado: 409) | ❌ (403) |
| **A5** Eliminar un horario | ❌ (401) | ❌ (403) | ✅ solo los suyos y sin reservar | ❌ (403) |
| Agendar una tutoría | ❌ (401) | ✅ | ❌ (403) | ❌ (403) |
| Ver tutorías | ❌ (401) | ✅ las suyas | ✅ las suyas | ✅ todas |
| Cancelar una tutoría | ❌ (401) | ✅ si participa | ✅ si participa | ✅ |
| Marcar una tutoría como realizada | ❌ (401) | ❌ (403) | ✅ si es su tutoría | ✅ |
| Buscar usuarios y ver perfiles | ❌ (401) | ✅ | ✅ | ✅ (también ve correo y estado) |
| Ver necesidades de accesibilidad de un estudiante | ❌ (401) | ❌ | ✅ solo de sus estudiantes | ✅ |
| Enviar y leer mensajes propios | ❌ (401) | ✅ | ✅ | ✅ |
| Estadísticas y gestión de usuarios (suspender/reactivar) | ❌ (401) | ❌ (403) | ❌ (403) | ✅ (no su propia cuenta) |

## Dónde se aplica en el código

| Nivel | Archivo | Qué hace |
|---|---|---|
| Autenticación (401) | `backend/src/middlewares/auth.middleware.js` → `verificarToken` | Verifica firma, algoritmo (HS256) y expiración del JWT; carga el usuario de la BD (si está suspendido o no existe → 401) |
| Autorización por rol (403) | `auth.middleware.js` → `permitirRoles(...)`, usado en `backend/src/routes/*.routes.js` | Ejemplo: `router.post('/', verificarToken, permitirRoles('tutor'), ...)` |
| Propiedad del recurso (403) | `backend/src/controllers/*.controller.js` | Ejemplo: `if (h.tutor.toString() !== req.usuario.id) return res.status(403)...` |
| Interfaz según el rol | `frontend/js/app.js` → `actualizarInterfaz()` y `puedeVer()` | Muestra solo las opciones del rol. **No es una medida de seguridad**: quien decide es la API |

**Cambio de rol con token vigente** (pregunta 21): como `verificarToken` lee el rol desde la base de datos en cada petición, quitar el rol o suspender una cuenta tiene efecto inmediato. No hay que esperar a que el token expire.
