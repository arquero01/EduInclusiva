# Historial de cambios — EduInclusiva

Registro de todo lo desarrollado sobre el código base del repositorio
`Proyecto-a-la-Web`, siguiendo la guía de accesibilidad del curso
(`dfloaizab/WebProgramming/2025A/Unidad3/Accesibility`).

## Versión 1.3 — Orden de tabulación lógico
- El encabezado pasó a ocupar todo el ancho, con la marca a la izquierda. Así el orden visual coincide con el orden del HTML y del tabulador: **enlaces de salto → encabezado → menú → contenido → pie de página**.
- Nuevo enlace **"Saltar al menú de navegación"**, que en celular abre el menú.
- Las tablas y el chat solo son parada de Tab cuando tienen contenido que desplazar: no hay paradas vacías.
- El panel de Accesibilidad se cierra al salir de él con Tab, para que el foco no quede detrás del panel.
- La altura del encabezado se mide en tiempo real para que el foco nunca quede tapado, incluso con texto grande.
- Nuevas pruebas automáticas: `orden_tabulacion.py` y `enlaces_de_salto.py`.

## Versión 1.2 — Pestañas y buscador de usuarios
- **Corrección:** los horarios que publica un tutor no le aparecían al estudiante cuando ambos estaban abiertos en pestañas distintas. Había dos causas:
  - la sesión era compartida entre pestañas, así que la última en iniciar sesión cambiaba el usuario de todas;
  - cada pestaña guardaba una copia vieja de los datos y podía borrar los cambios de otra.
- Ahora la sesión es propia de cada pestaña (`sessionStorage`) y los datos se vuelven a leer en cada vista y en cada acción.
- Aviso **"Hay información nueva"** con botón **Actualizar vista**, sin mover el foco.
- Los mensajes nuevos aparecen en vivo en la conversación abierta.
- Si dos estudiantes intentan reservar el mismo horario, el segundo recibe un aviso.
- **Nuevo módulo Buscar usuarios:**
  - búsqueda por nombre o materia, sin importar tildes ni mayúsculas, y filtro por rol;
  - perfil con horarios del tutor y botón **Agendar**;
  - botón **Enviar mensaje**;
  - privacidad: las necesidades de accesibilidad de un estudiante solo las ven sus tutores y el administrador.

## Versión 1.1 — Mejor uso del espacio
- El contenido ocupa todo el ancho de la pantalla.
- La mensajería llena el alto disponible.
- El perfil académico se muestra en columnas.
- Los botones de las tarjetas quedan alineados.
- Inicio tiene un nuevo recuadro: "Nuestro compromiso de accesibilidad".
- El emoji ♿ se reemplazó por el símbolo universal de accesibilidad, en SVG.

## Versión 1.0 — Primera entrega (principios Perceptible y Operable)
- El código base, que era un solo HTML con Tailwind por CDN, se separó en `index.html`, `css/styles.css` y `js/app.js`, con una hoja de estilos propia.
- Las 7 funcionalidades del MVP:
  1. registro e inicio de sesión;
  2. perfil académico;
  3. disponibilidad horaria;
  4. agendamiento;
  5. mensajería;
  6. panel administrativo;
  7. historial de tutorías.
- **Perceptible:**
  - texto alternativo;
  - estructura semántica;
  - contraste AA;
  - estados con icono y texto;
  - zoom al 200 % y reflow a 320 px;
  - alto contraste y tamaño de texto ajustable.
- **Operable:**
  - todo funciona con teclado;
  - enlace de salto;
  - foco visible;
  - Escape cierra menús y diálogos;
  - títulos de página por vista;
  - objetivos de 44 px;
  - sin límites de tiempo;
  - movimiento reducido.
- Avances de **Comprensible** y **Robusto**:
  - mensajes de error claros;
  - confirmaciones antes de acciones importantes;
  - `role="status"` en los avisos;
  - HTML válido.
- **Verificación:** axe-core sin violaciones y contraste comprobado con `tests/contraste.js`.
