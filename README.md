# EduInclusiva — Plataforma de Educación Inclusiva Comunitaria

**ODS:** 4 (Educación de calidad) y 10 (Reducción de las desigualdades): igualdad y acceso a la educación.

Plataforma web que conecta estudiantes con tutores voluntarios para agendar tutorías accesibles.
**Primera entrega:** la página cumple dos de los principios fundamentales de las pautas **WCAG 2.2 (POUR)**: **Perceptible** y **Operable**, siguiendo la guía de accesibilidad del curso.

---

## Cómo ejecutarla

No requiere instalación ni dependencias. Puedes:

- Abrir `index.html` directamente en el navegador, o
- Servir la carpeta, por ejemplo con `python -m http.server 8000`, y entrar a `http://localhost:8000`.

Los datos se guardan en el navegador (`localStorage`) para simular el backend en esta entrega.

### Cuentas de demostración (contraseña: `Demo1234`)

| Rol | Correo |
|---|---|
| Estudiante | `ana@eduinclusiva.co` |
| Tutor | `carlos@eduinclusiva.co` |
| Administrador | `admin@eduinclusiva.co` |

También se puede crear una cuenta nueva desde **Ingresar o registrarse**.

---

## Funcionalidades del MVP

| # | Funcionalidad | Dónde está |
|---|---|---|
| 1 | Registro e inicio de sesión (estudiantes y tutores) | Vista **Ingresar o registrarse** |
| 2 | Creación y edición de perfil académico | Vista **Mi perfil académico** (nivel, materias, biografía y necesidades de accesibilidad) |
| 3 | Publicación de disponibilidad horaria | Vista **Mi disponibilidad** (rol tutor): publicar y eliminar horarios |
| 4 | Sistema básico de agendamiento de tutorías | Vista **Agendar tutoría** (rol estudiante): filtros, confirmación y cancelación |
| 5 | Sistema de mensajería interna simple | Vista **Mensajes**: conversaciones entre estudiantes, tutores y administración |
| 6 | Panel administrativo para gestión de usuarios | Vista **Panel administrativo**: estadísticas, búsqueda, filtro por rol, suspender/reactivar |
| 7 | Historial de tutorías realizadas | Vista **Historial de tutorías**: resumen, filtro por estado y "marcar como realizada" |
| + | Búsqueda de usuarios | Vista **Buscar usuarios**: busca por nombre o materia (no importan tildes ni mayúsculas) y filtra por rol. El perfil muestra los horarios del tutor con botón para agendar y un botón para enviar mensaje. Las necesidades de accesibilidad de un estudiante solo las ven sus tutores y la administración |

El menú muestra solo las vistas permitidas para cada rol.

**Varias pestañas a la vez:** la sesión es propia de cada pestaña, así que se puede tener un tutor en una y un estudiante en otra. Si un tutor publica un horario, la pestaña del estudiante muestra el aviso "Hay información nueva" con un botón **Actualizar vista**, sin mover el foco. Los mensajes nuevos aparecen en vivo en la conversación abierta.

## Estructura del proyecto

```
index.html          Estructura semántica de todas las vistas
css/styles.css      Estilos (paleta con contraste verificado, foco visible, diseño adaptable)
js/app.js           Lógica: rutas, sesión, formularios y datos de ejemplo
img/tutoria.svg     Ilustración de la portada (con texto alternativo)
img/favicon.svg     Icono del sitio
tests/contraste.js  Verificación de contraste de la paleta: node tests/contraste.js
tests/*.py          Pruebas automáticas (axe, teclado, orden de tabulación, pestañas, búsqueda)
CAMBIOS.md          Historial de todo lo desarrollado
```

**Cambios respecto al código base:** se mantuvieron las secciones, el diseño de menú lateral y la paleta índigo, y se separó el código en HTML, CSS y JS. Se reemplazó Tailwind por CDN por una hoja de estilos propia para controlar contraste, foco y tamaños, y para que la página funcione sin conexión. El menú del código base desaparecía en celulares (`hidden md:flex`); ahora hay un botón **Menú** accesible.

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
| 1.4.3 Contraste mínimo | AA | Todo el texto supera 4.5:1 (la mayoría más de 7:1). Ver `tests/contraste.js`. |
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

## Cómo se verificó

| Prueba | Resultado |
|---|---|
| **axe-core** (WCAG 2.0, 2.1 y 2.2 A/AA + buenas prácticas) en todas las vistas, con cada rol, en modo normal y en alto contraste, con errores de formulario visibles y con diálogos abiertos | **0 violaciones** |
| Contraste de la paleta (`node tests/contraste.js`) | 18 de 18 combinaciones cumplen |
| Navegación solo con teclado (skip link, menú, iniciar sesión, agendar, Escape en diálogos y menús, regreso del foco) | Correcta |
| Orden de tabulación en todas las vistas y roles, en computador (1440 px) y celular (375 px): `tests/orden_tabulacion.py` | 20 de 20 recorridos en orden lógico |
| Reflow a 320 px y zoom del 200 % (640 px) | Sin desplazamiento horizontal |
| Validación de HTML (html-validate) | Sin errores de sintaxis |

### Prueba manual sugerida (lista de verificación de la guía)

1. Recarga la página y presiona **Tab**: debe aparecer "Saltar al contenido principal".
2. Navega por todo el sitio solo con **Tab, Shift + Tab, Enter, Espacio y Escape**.
3. Usa el zoom del navegador al **200 %** y reduce la ventana a un ancho de celular.
4. Activa **Accesibilidad → Alto contraste** y **Texto muy grande**.
5. Prueba con un lector de pantalla (NVDA en Windows o VoiceOver en Mac): al agendar debe anunciarse "Tutoría agendada…".
6. Ejecuta **Lighthouse** o **WAVE** desde el navegador.

### Ejecutar las pruebas automáticas

```bash
pip install playwright && playwright install chromium
cd tests && npm install && cd ..
python -m http.server 8000 &          # en otra terminal si prefieres
python tests/auditoria_axe.py           # accesibilidad WCAG con axe-core
python tests/orden_tabulacion.py        # orden lógico del tabulador
python tests/enlaces_de_salto.py        # enlaces de salto y panel de ajustes
python tests/pruebas_funcionales.py     # flujos con teclado, reflow y foco
python tests/pruebas_pestanas_y_busqueda.py  # tutor y estudiante en pestañas + buscador
node tests/contraste.js                 # contraste de la paleta
```

## Limitaciones conocidas (para próximas entregas)

- No hay backend: los datos y las contraseñas viven en el navegador solo para la demostración. Por eso se comparten entre pestañas del mismo navegador, pero **no** entre computadores o navegadores distintos. En producción la autenticación debe hacerse en el servidor y las contraseñas deben guardarse cifradas.
- La mensajería no es en tiempo real.
