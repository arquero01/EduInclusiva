from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
    KeepTogether, HRFlowable, NextPageTemplate,
)

BASE = Path(__file__).resolve().parent
OUTPUT = BASE / 'Guia_tecnica_EduInclusiva.pdf'
NAVY = colors.HexColor('#15324B')
TEAL = colors.HexColor('#087E78')
MINT = colors.HexColor('#EAF6F3')
PALE = colors.HexColor('#F2F6FA')
INK = colors.HexColor('#243746')
MUTED = colors.HexColor('#617586')
GOLD = colors.HexColor('#E9A23B')
WHITE = colors.white

font_regular = Path('C:/Windows/Fonts/arial.ttf')
font_bold = Path('C:/Windows/Fonts/arialbd.ttf')
font_italic = Path('C:/Windows/Fonts/ariali.ttf')
if font_regular.exists() and font_bold.exists():
    pdfmetrics.registerFont(TTFont('ArialEdu', str(font_regular)))
    pdfmetrics.registerFont(TTFont('ArialEdu-Bold', str(font_bold)))
    if font_italic.exists():
        pdfmetrics.registerFont(TTFont('ArialEdu-Italic', str(font_italic)))
    FONT, BOLD, ITALIC = 'ArialEdu', 'ArialEdu-Bold', 'ArialEdu-Italic'
else:
    FONT, BOLD, ITALIC = 'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique'

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CoverTitleEdu', fontName=BOLD, fontSize=30, leading=36, textColor=NAVY, alignment=TA_LEFT, spaceAfter=12))
styles.add(ParagraphStyle(name='CoverSubEdu', fontName=FONT, fontSize=13, leading=20, textColor=MUTED, alignment=TA_LEFT, spaceAfter=14))
styles.add(ParagraphStyle(name='H1Edu', fontName=BOLD, fontSize=19, leading=24, textColor=NAVY, spaceBefore=5, spaceAfter=9, keepWithNext=True))
styles.add(ParagraphStyle(name='H2Edu', fontName=BOLD, fontSize=12, leading=16, textColor=TEAL, spaceBefore=10, spaceAfter=5, keepWithNext=True))
styles.add(ParagraphStyle(name='BodyEdu', fontName=FONT, fontSize=9.4, leading=14, textColor=INK, spaceAfter=6))
styles.add(ParagraphStyle(name='SmallEdu', fontName=FONT, fontSize=8, leading=11, textColor=MUTED, spaceAfter=4))
styles.add(ParagraphStyle(name='BulletEdu', fontName=FONT, fontSize=9.2, leading=13.3, textColor=INK, leftIndent=13, firstLineIndent=-8, bulletIndent=2, spaceAfter=3))
styles.add(ParagraphStyle(name='QEdu', fontName=BOLD, fontSize=9.6, leading=13, textColor=NAVY, spaceAfter=3))
styles.add(ParagraphStyle(name='AEdu', fontName=FONT, fontSize=9.1, leading=13.2, textColor=INK, leftIndent=10, spaceAfter=7))
styles.add(ParagraphStyle(name='CellEdu', fontName=FONT, fontSize=8, leading=10.5, textColor=INK))
styles.add(ParagraphStyle(name='CellHeadEdu', fontName=BOLD, fontSize=8, leading=10.5, textColor=WHITE))
styles.add(ParagraphStyle(name='CenterEdu', fontName=BOLD, fontSize=8.3, leading=11, textColor=NAVY, alignment=TA_CENTER))
styles.add(ParagraphStyle(name='CalloutEdu', fontName=FONT, fontSize=9.1, leading=13.5, textColor=NAVY, spaceAfter=0))
styles.add(ParagraphStyle(name='TagEdu', fontName=BOLD, fontSize=8, leading=10, textColor=TEAL, alignment=TA_CENTER))


def P(text, style='BodyEdu'):
    return Paragraph(text, styles[style])


def bullet(text):
    return Paragraph('• ' + text, styles['BulletEdu'])


def section(title, subtitle=None):
    result = [P(title, 'H1Edu'), HRFlowable(width='100%', thickness=1, color=colors.HexColor('#DCE7ED'), spaceAfter=9)]
    if subtitle:
        result.append(P(subtitle, 'BodyEdu'))
    return result


def callout(text, bg=MINT):
    t = Table([[P(text, 'CalloutEdu')]], colWidths=[170*mm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), bg),
        ('BOX', (0, 0), (-1, -1), 0.6, colors.HexColor('#C8E4DE')),
        ('LEFTPADDING', (0, 0), (-1, -1), 10), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 8), ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    return t


def data_table(headers, rows, widths, repeat=1):
    data = [[P(escape(str(x)), 'CellHeadEdu') for x in headers]]
    for row in rows:
        data.append([P(str(x), 'CellEdu') for x in row])
    t = Table(data, colWidths=widths, repeatRows=repeat, hAlign='LEFT')
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), NAVY),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [WHITE, PALE]),
        ('GRID', (0, 0), (-1, -1), 0.35, colors.HexColor('#D8E2E9')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6), ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    return t


def qa(question, answer):
    return KeepTogether([P('PREGUNTA  ' + question, 'QEdu'), P('<b>Respuesta sugerida:</b> ' + answer, 'AEdu')])


def draw_page(canvas, doc):
    canvas.saveState()
    w, h = A4
    if doc.page == 1:
        canvas.setFillColor(NAVY)
        canvas.rect(0, h - 11*mm, w, 11*mm, stroke=0, fill=1)
        canvas.setFillColor(TEAL)
        canvas.rect(0, h - 12.5*mm, w, 1.5*mm, stroke=0, fill=1)
    else:
        canvas.setStrokeColor(colors.HexColor('#DCE7ED'))
        canvas.setLineWidth(0.6)
        canvas.line(20*mm, h - 14*mm, w - 20*mm, h - 14*mm)
        canvas.setFont(FONT, 7.5)
        canvas.setFillColor(MUTED)
        canvas.drawString(20*mm, h - 11*mm, 'EDUINCLUSIVA  /  GUÍA PARA DEFENSA TÉCNICA')
    canvas.setStrokeColor(colors.HexColor('#DCE7ED'))
    canvas.line(20*mm, 14*mm, w - 20*mm, 14*mm)
    canvas.setFont(FONT, 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20*mm, 9*mm, 'Documento de apoyo · 27 de noviembre de 2026')
    canvas.drawRightString(w - 20*mm, 9*mm, f'{doc.page}')
    canvas.restoreState()


doc = SimpleDocTemplate(
    str(OUTPUT), pagesize=A4,
    rightMargin=20*mm, leftMargin=20*mm,
    topMargin=22*mm, bottomMargin=20*mm,
    title='Guía técnica y preguntas de defensa — EduInclusiva',
    author='EduInclusiva',
    subject='Arquitectura, autenticación, seguridad, datos y preguntas para sustentación académica',
)
story = []

# Portada
story += [Spacer(1, 20*mm), P('GUÍA TÉCNICA', 'TagEdu'), Spacer(1, 5*mm)]
story += [P('EduInclusiva', 'CoverTitleEdu'), P('Arquitectura, flujos importantes y preguntas con respuestas para la sustentación del proyecto.', 'CoverSubEdu')]
story += [HRFlowable(width='32%', thickness=3, color=GOLD, hAlign='LEFT', spaceBefore=3, spaceAfter=14)]
story += [P('Plataforma web para conectar estudiantes y tutores voluntarios, organizar tutorías accesibles y facilitar la comunicación académica.', 'BodyEdu'), Spacer(1, 7*mm)]
tags = Table([[P('FRONTEND<br/>HTML · CSS · JS', 'CenterEdu'), P('API<br/>NODE.JS · EXPRESS', 'CenterEdu'), P('DATOS<br/>MONGODB · MONGOOSE', 'CenterEdu')]], colWidths=[55*mm, 55*mm, 55*mm])
tags.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), PALE), ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#DCE7ED')),
    ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#DCE7ED')),
    ('TOPPADDING', (0, 0), (-1, -1), 11), ('BOTTOMPADDING', (0, 0), (-1, -1), 11),
]))
story += [tags, Spacer(1, 14*mm), callout('<b>Objetivo de esta guía:</b> explicar no solo qué hace la plataforma, sino por qué se tomaron sus decisiones técnicas y cómo defenderlas con claridad ante preguntas del profesor.'), Spacer(1, 10*mm)]
story += [P('ODS 4 · Educación de calidad &nbsp;&nbsp; | &nbsp;&nbsp; ODS 10 · Reducción de las desigualdades', 'SmallEdu')]
story += [PageBreak()]

# Índice y resumen
story += section('Contenido y presentación breve')
for item in [
    '<b>1.</b> Resumen y arquitectura de la aplicación',
    '<b>2.</b> Componentes y organización del código',
    '<b>3.</b> Flujos técnicos clave: API, autenticación y reservas',
    '<b>4.</b> Seguridad, privacidad y accesibilidad',
    '<b>5.</b> Datos, pruebas y despliegue',
    '<b>6.</b> Preguntas probables del profesor con respuestas sugeridas',
    '<b>7.</b> Mejoras futuras y discurso de cierre',
]:
    story.append(bullet(item))
story += [Spacer(1, 5), P('Resumen de 30 segundos', 'H2Edu'), callout('“EduInclusiva es una aplicación web organizada como un monolito modular: un frontend accesible en HTML, CSS y JavaScript se comunica con una API REST en Express. La API autentica con JWT, aplica permisos por rol y propiedad, valida las entradas y persiste usuarios, horarios, tutorías y mensajes en MongoDB mediante Mongoose. El mismo servidor entrega la página y la API.”')]
story += section('1. Resumen y arquitectura')
story += [P('<b>Tipo de arquitectura:</b> cliente-servidor, con backend monolítico modular y API REST. No son microservicios: el frontend y el backend se despliegan juntos para el MVP; MongoDB es el servicio de persistencia separado.'), P('<b>Frontend:</b> aplicación de una sola página (SPA) ligera, construida sin framework. La navegación interna usa fragmentos de URL como <font name="Courier">#inicio</font> y <font name="Courier">#agendar</font>; los datos se solicitan al backend con <font name="Courier">fetch</font>.'), P('<b>Backend:</b> Node.js + Express. Define middleware común, agrupa rutas por recurso, valida peticiones y delega la lógica en controladores. Mongoose mapea documentos de MongoDB a modelos JavaScript.'), P('<b>Decisión de despliegue:</b> Express sirve también los archivos estáticos del frontend. En producción hay una URL para la página y <font name="Courier">/api/*</font>, lo que simplifica el despliegue y evita CORS entre ambos.'), P('Diagrama lógico', 'H2Edu')]
arch = Table([
    [P('<b>NAVEGADOR</b><br/>HTML · CSS · JS<br/>Vista + navegación', 'CellEdu'), P('→', 'CenterEdu'), P('<b>EXPRESS</b><br/>middleware · rutas<br/>controladores', 'CellEdu'), P('→', 'CenterEdu'), P('<b>MONGOOSE</b><br/>modelos · reglas<br/>consultas', 'CellEdu'), P('→', 'CenterEdu'), P('<b>MONGODB</b><br/>usuarios · horarios<br/>tutorías · mensajes', 'CellEdu')],
    [P('Token Bearer en llamadas protegidas', 'CellEdu'), P('→', 'CenterEdu'), P('Autenticación · autorización · validación', 'CellEdu'), P('→', 'CenterEdu'), P('CRUD y operaciones atómicas', 'CellEdu'), P('→', 'CenterEdu'), P('Persistencia documental', 'CellEdu')],
], colWidths=[31*mm, 7*mm, 35*mm, 7*mm, 31*mm, 7*mm, 37*mm])
arch.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), PALE), ('BOX', (0, 0), (-1, -1), 0.6, colors.HexColor('#D8E2E9')), ('INNERGRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#D8E2E9')), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('ALIGN', (0, 0), (-1, -1), 'CENTER'), ('TOPPADDING', (0, 0), (-1, -1), 7), ('BOTTOMPADDING', (0, 0), (-1, -1), 7)]))
story += [arch, Spacer(1, 7), P('Una petición típica recorre: navegador → middleware de seguridad y JSON → ruta → autenticación/autorización → validación Zod → controlador → modelo Mongoose → MongoDB → respuesta JSON.', 'SmallEdu'), PageBreak()]

# Componentes
story += section('2. Componentes y organización del código')
rows = [
    ('frontend/index.html, css/styles.css, js/app.js', 'Interfaz, estilos adaptables, navegación, almacenamiento de preferencias y sesión, cliente fetch de la API.'),
    ('backend/src/app.js', 'Construye Express, configura Helmet, CORS, límites, rutas API, ruta de salud y archivos estáticos.'),
    ('backend/src/server.js', 'Conecta con MongoDB, carga datos demo si aplica e inicia el listener HTTP.'),
    ('backend/src/routes/', 'Declara las rutas y encadena middleware de autenticación, autorización, validación y controladores.'),
    ('backend/src/controllers/', 'Implementa acciones de negocio: autenticación, perfiles, disponibilidad, reservas, mensajes y administración.'),
    ('backend/src/models/', 'Define esquemas, tipos, enumeraciones, relaciones por ObjectId e índices MongoDB.'),
    ('backend/src/middlewares/', 'JWT/roles, validación de parámetros y cuerpos, límites de solicitudes y manejo de errores.'),
    ('backend/src/validaciones/esquemas.js', 'Esquemas Zod: normaliza y valida datos entrantes antes del controlador.'),
    ('backend/src/config/passport.js', 'Integración opcional con Google OAuth 2.0 y comprobación del parámetro state.'),
    ('backend/tests/', 'Pruebas de API con Jest y Supertest; MongoDB real de prueba o servidor en memoria.'),
]
story += [data_table(['Módulo', 'Responsabilidad'], rows, [62*mm, 93*mm]), Spacer(1, 9), P('La separación entre <font name="Courier">app.js</font> y <font name="Courier">server.js</font> es deliberada: permite importar la aplicación Express sin abrir un puerto, condición útil para probar rutas con Supertest.', 'BodyEdu'), P('REST significa que los recursos se manipulan mediante rutas y métodos HTTP: por ejemplo, <font name="Courier">GET</font> consulta, <font name="Courier">POST</font> crea, <font name="Courier">PUT</font> actualiza y <font name="Courier">PATCH</font> cambia parcialmente el estado.', 'BodyEdu')]
story += section('3. Flujos técnicos clave')
story += [P('3.1 Registro e inicio de sesión', 'H2Edu')]
for x in [
    'El navegador envía correo y contraseña como JSON a <font name="Courier">POST /api/auth/registro</font> o <font name="Courier">POST /api/auth/login</font>.',
    'Zod normaliza el correo y valida formato, longitud y fortaleza básica de contraseña. El rol registrable se limita a estudiante o tutor.',
    'El modelo Usuario aplica bcrypt antes de guardar. El hash está oculto en consultas normales mediante <font name="Courier">select: false</font>.',
    'En login se compara la contraseña con bcrypt y se responde con un JWT firmado HS256; el mensaje de error no revela si falló el correo o la contraseña.',
    'El cliente conserva el token en <font name="Courier">sessionStorage</font> y añade <font name="Courier">Authorization: Bearer …</font> a las peticiones protegidas. Al cerrar la pestaña se termina esa sesión local.',
]: story.append(bullet(x))
story += [P('3.2 ¿Qué ocurre al validar el JWT?', 'H2Edu'), P('El middleware comprueba la firma y expiración, exige el algoritmo HS256 y obtiene el identificador de <font name="Courier">sub</font>. Después consulta el usuario en MongoDB, verifica que esté activo y toma su rol vigente. Por eso la suspensión o cambio de rol puede aplicar inmediatamente, aunque el token todavía no haya expirado. El payload incluye identificador y rol, pero un JWT firmado está codificado, no cifrado: no se deben poner secretos dentro.', 'BodyEdu')]
story += [P('3.3 Autenticación frente a autorización', 'H2Edu'), data_table(['Concepto', 'Pregunta que responde', 'Respuesta de API'], [
    ('Autenticación', '¿Quién eres? ¿Presentaste identidad válida?', '401 si no hay token, es inválido o expiró.'),
    ('Autorización', '¿Tu rol o relación te permite hacer esto?', '403 si hay sesión pero faltan permisos.'),
    ('Propiedad', '¿Este recurso pertenece a quien lo solicita?', 'El controlador verifica los participantes o dueño.'),
], [34*mm, 69*mm, 52*mm]), Spacer(1, 8), P('El control de interfaz por rol mejora la experiencia, pero no es la barrera de seguridad. La API vuelve a comprobar identidad, rol y propiedad en el servidor.', 'BodyEdu')]
story += [P('3.4 OAuth con Google (opcional)', 'H2Edu'), P('Si se definen credenciales Google, Passport inicia el flujo Authorization Code. Un valor aleatorio <font name="Courier">state</font> se guarda en cookie HttpOnly de corta duración y se compara al volver, mitigando CSRF. Solo se acepta un correo verificado para vincular cuentas. Google autentica al usuario; luego la plataforma emite su propio JWT. El token propio vuelve en el fragmento URL (#), que no se envía al servidor en la petición HTTP, y el frontend lo guarda y limpia la barra del navegador.', 'BodyEdu')]
story += [PageBreak()]

# Reservas, seguridad, accesibilidad
story += section('3.5 Reserva de tutorías y consistencia')
story += [P('Los horarios tienen estado <font name="Courier">disponible</font> o <font name="Courier">reservado</font>; las tutorías, <font name="Courier">agendada</font>, <font name="Courier">realizada</font> o <font name="Courier">cancelada</font>. Para agendar, el backend ejecuta una actualización condicional de un solo documento: solo cambia a reservado si todavía está disponible. Si dos estudiantes intentan reservar simultáneamente, solo uno satisface esa condición; el otro obtiene conflicto HTTP 409.'), P('Después se crea la tutoría con el tutor, el estudiante, la materia, fecha y demás datos. Al cancelar, el horario reservado se libera. Los controladores también comprueban que una fecha no haya pasado y que solo participantes, tutor dueño o administrador realicen las acciones permitidas.', 'BodyEdu'), callout('<b>Respuesta honesta si preguntan por transacciones:</b> la reserva condicional evita la doble reserva del mismo horario. Sin embargo, cambiar el horario y crear la tutoría son dos operaciones separadas; para garantizar atomicidad entre ambas ante cualquier fallo, una evolución sería usar transacción MongoDB en un replica set o implementar compensación/rollback.'), Spacer(1, 9)]
story += section('4. Seguridad, privacidad y accesibilidad')
story += [P('Controles implementados', 'H2Edu')]
for x in [
    '<b>Contraseñas:</b> hash bcrypt con costo 10; nunca se persiste ni devuelve texto plano.',
    '<b>Tokens:</b> firma HS256, expiración configurable (una hora por defecto) y verificación estricta del algoritmo.',
    '<b>Roles y propiedad:</b> estudiante, tutor y administrador; el registro público no permite crear un administrador.',
    '<b>Entradas:</b> validación Zod, normalización de correo, longitudes máximas, validación de IDs y límite de JSON a 20 KB.',
    '<b>Abuso:</b> límites de solicitudes generales, de login y de registro. Helmet añade cabeceras de seguridad; CORS se restringe a orígenes configurados.',
    '<b>Datos:</b> el archivo <font name="Courier">.env</font> se excluye de Git; no se registra la URI completa de MongoDB ni credenciales.',
    '<b>OAuth:</b> state aleatorio, cookie HttpOnly/SameSite=Lax y atributo Secure en producción.',
]: story.append(bullet(x))
story += [P('Accesibilidad', 'H2Edu'), P('El frontend incorpora HTML semántico, enlace para saltar al contenido, foco visible y gestionado al cambiar de vista, navegación por teclado, etiquetas accesibles, ajustes de contraste/tamaño de texto, diseño adaptable y opción de movimiento reducido. La carpeta <font name="Courier">pruebas/</font> contiene auditoría axe-core y recorridos funcionales de teclado, foco, móvil y navegación. En la defensa conviene mostrarlo en vivo en vez de limitarse a afirmarlo.', 'BodyEdu')]
story += [P('Riesgos y límites que demuestran criterio técnico', 'H2Edu')]
for x in [
    'sessionStorage reduce la persistencia tras cerrar la pestaña, pero un XSS en el mismo origen podría leer el JWT. Helmet y el escape correcto reducen riesgo, no lo eliminan; una opción de evolución es sesión con cookie HttpOnly/Secure/SameSite y protección CSRF apropiada.',
    'El limitador estándar usa almacenamiento local del proceso; con varias instancias conviene un almacén compartido para que el límite sea coherente entre ellas.',
    'En producción hay que suministrar un JWT_SECRET aleatorio, credenciales MongoDB protegidas, HTTPS y variables de entorno reales; las credenciales demo no son para producción.',
]: story.append(bullet(x))
story += [PageBreak()]

# Datos y pruebas
story += section('5. Datos, pruebas y despliegue')
story += [P('Modelo de datos conceptual', 'H2Edu'), data_table(['Entidad', 'Campos / relación importante'], [
    ('Usuario', 'nombre, email único, hash de contraseña opcional para OAuth, googleId, rol, estado y perfil académico.'),
    ('Horario', 'tutor (referencia a Usuario), materia, fecha/hora de Colombia, duración, modalidad y estado. Índice único tutor + fecha + hora.'),
    ('Tutoria', 'referencias a tutor y estudiante, horario opcional, datos de la sesión y estado.'),
    ('Mensaje', 'emisor y destinatario como referencias a Usuario, texto y fecha.'),
], [35*mm, 120*mm]), Spacer(1, 8), P('MongoDB es una base documental: cada registro se almacena como documento BSON. Mongoose agrega esquemas, validaciones de tipos, referencias, hooks y acceso organizado desde Node.js. La relación se expresa con ObjectId; no significa que MongoDB imponga claves foráneas como una base relacional.', 'BodyEdu')]
story += [P('Pruebas', 'H2Edu'), P('Jest ejecuta las pruebas; Supertest envía solicitudes HTTP a la instancia Express sin depender de un navegador. Las pruebas usan <font name="Courier">MONGODB_URI_TEST</font> si se configura o MongoDB Memory Server para levantar una base aislada. La suite cubre autenticación, roles, límites, Google OAuth y escenarios autorizados/no autorizados. Para el navegador hay auditorías de accesibilidad y scripts funcionales con Playwright.', 'BodyEdu')]
for x in [
    'Una prueba unitaria verifica una pieza aislada; una prueba de integración verifica componentes juntos, por ejemplo una ruta Express + MongoDB.',
    'Casos importantes: credenciales correctas/incorrectas; token ausente/alterado/expirado; estudiante intentando una operación administrativa; reserva simultánea; cuenta suspendida.',
    'Un estado HTTP 200/201 indica éxito; 400 entrada inválida; 401 falta de autenticación; 403 permiso insuficiente; 404 recurso/ruta inexistente; 409 conflicto como horario ocupado; 429 exceso de solicitudes.',
]: story.append(bullet(x))
story += [P('Arranque y despliegue', 'H2Edu'), P('En local, el backend carga configuración desde .env, se conecta a MongoDB, crea datos demo si la base está vacía (salvo <font name="Courier">SEED_DEMO=false</font>) y escucha en <font name="Courier">PORT</font> o 3000. Render ejecuta el backend y sirve frontend; MongoDB Atlas mantiene la persistencia fuera del disco efímero del servicio. El endpoint <font name="Courier">/api/salud</font> entrega una comprobación sencilla de estado.', 'BodyEdu')]
story += [callout('<b>Importante:</b> un seed de demostración es conveniencia de desarrollo/prueba. Antes de un uso real se debe desactivar o controlar adecuadamente, cambiar secretos, revisar usuarios iniciales y configurar Atlas/Render con credenciales y permisos mínimos.'), PageBreak()]

# Q&A
story += section('6. Preguntas probables del profesor', 'Respuestas sugeridas en primera persona. Ajusta la redacción a tu forma de hablar y acompáñala con una demostración cuando sea posible.')
qas = [
('¿Qué arquitectura eligieron y por qué?', 'Usamos cliente-servidor con una API REST y un monolito modular. Para el alcance del MVP es más simple de ejecutar y desplegar que microservicios, pero la separación en rutas, controladores, modelos y middleware mantiene responsabilidades claras.'),
('¿Qué significa que sea un monolito modular?', 'El backend se despliega como una aplicación, no como muchos servicios independientes. Dentro del proceso organizamos módulos por función y recurso; así evitamos complejidad operativa sin mezclar toda la lógica en un único archivo.'),
('¿Por qué separar app.js de server.js?', 'app.js configura Express y exporta la aplicación; server.js conecta la base y abre el puerto. Así Supertest puede probar la API sin levantar un listener real y el arranque queda separado de la configuración HTTP.'),
('¿Qué es REST en su proyecto?', 'Es una API que expone recursos por rutas y usa métodos HTTP con significados consistentes. Por ejemplo, GET consulta, POST crea, PUT actualiza un perfil y PATCH cambia estado de una tutoría o usuario.'),
('¿JWT está cifrado? ¿Qué lleva?', 'No: está firmado y codificado, no cifrado. Nuestro payload lleva sub como identificador de usuario y rol, más los tiempos de emisión y expiración. No incluimos contraseñas ni datos sensibles; la firma permite detectar modificaciones.'),
('¿Qué pasa cuando expira o se roba un token?', 'Un token expirado o modificado recibe 401. La vigencia por defecto es una hora y se almacena por pestaña. La consulta del usuario en la base permite bloquear cuentas, pero no hace que un token robado deje de ser utilizable antes de expirar; una mejora sería revocación explícita o cookies HttpOnly con estrategia de sesión.'),
('¿Cómo evitan que alguien se registre como admin?', 'El esquema Zod solo acepta estudiante o tutor. El primer administrador proviene del seed o de una acción controlada; nunca se confía en un rol admin enviado desde el navegador.'),
('¿Cuál es la diferencia entre 401 y 403?', '401 significa que no se pudo autenticar la solicitud, por ejemplo falta o expiró el token. 403 significa que sí hay usuario autenticado, pero su rol o relación con el recurso no le permite esa acción.'),
('¿Cómo protegen una ruta administrativa?', 'Primero verificarToken valida el JWT y recupera al usuario activo; después permitirRoles(admin) exige rol administrador; por último la ruta valida parámetros y el controlador realiza la operación. La UI no es la autoridad de seguridad.'),
('¿Cómo evitan guardar contraseñas en texto plano?', 'El modelo tiene un hook pre-save que aplica bcrypt con costo 10. En login se compara la clave ingresada con el hash. El campo no se selecciona por defecto y el serializador no lo devuelve.'),
('¿Cómo resuelven dos reservas al mismo tiempo?', 'La base cambia un horario a reservado solo si todavía cumple estado disponible. Esa actualización condicional es atómica para el documento, por eso solo una solicitud gana y la otra recibe 409. Para consistencia completa entre el horario y la nueva tutoría, una transacción sería una mejora.'),
('¿Por qué MongoDB y Mongoose?', 'MongoDB encaja con el modelo documental del MVP y permite almacenar perfiles y recursos con flexibilidad. Mongoose añade esquemas, índices y referencias desde JavaScript; también podemos migrar a SQL si las necesidades transaccionales y analíticas lo justifican.'),
('¿Qué hace Zod?', 'Valida y normaliza datos de entrada antes de ejecutar el controlador: formato de correo, tipos, longitudes, enumeraciones y IDs. Esto reduce estados inválidos y permite responder errores claros sin confiar en el cliente.'),
('¿Para qué sirve CORS? ¿Por qué se restringe?', 'CORS es una política del navegador que controla qué orígenes pueden leer respuestas de la API. Se permite solo la lista configurada para desarrollo; cuando backend y frontend comparten origen en producción, no se necesita abrir CORS a cualquier sitio.'),
('¿Qué aporta Helmet?', 'Configura cabeceras HTTP de seguridad, incluyendo una política de contenido. Es defensa en profundidad: no reemplaza validación, autorización ni prácticas seguras de renderizado.'),
('¿Qué aporta OAuth con Google y qué token utiliza la aplicación?', 'Google verifica la identidad en un flujo Authorization Code. La estrategia valida correo verificado y state; después EduInclusiva emite su propio JWT, que es el token usado en las rutas de la plataforma.'),
('¿Cómo probaron los permisos sin navegador?', 'Con Jest y Supertest enviamos solicitudes a Express y comprobamos estados y respuestas. La base de pruebas es aislada y se reinicia entre casos; también hay pruebas de interfaz y accesibilidad con Playwright.'),
('¿Qué garantiza que los mensajes sean privados?', 'Las rutas requieren autenticación y los controladores deben verificar los participantes antes de listar o leer una conversación. La autorización se comprueba en el backend para cada petición; no basta con ocultar conversaciones en el frontend.'),
('¿Qué hacen si MongoDB no está disponible?', 'La conexión falla antes de iniciar el servidor y se registra un error sin imprimir la cadena completa de conexión. En producción hace falta monitorización y alertas además del endpoint de salud.'),
('¿Cómo manejan accesibilidad?', 'Aplicamos estructura semántica, teclado, foco visible y gestionado, enlaces de salto, etiquetas accesibles, preferencias de contraste y adaptación móvil. Lo validamos con auditorías automatizadas y recorridos funcionales; una auditoría automatizada no reemplaza pruebas con usuarios y tecnologías de asistencia.'),
('¿Qué mejoraría con más tiempo?', 'Primero transacción/rollback en reservas, luego sesión más resistente a XSS y revocación, almacenamiento compartido del rate limiter si escalamos, monitoreo/logs estructurados sin datos sensibles, pruebas de carga y validación con usuarios con discapacidad.'),
]
for q, a in qas:
    story.append(qa(q, a))
story += [PageBreak()]

# Cierre
story += section('7. Mejoras futuras y cierre')
story += [P('Mejoras priorizadas por impacto', 'H2Edu'), data_table(['Prioridad', 'Mejora', 'Motivo'], [
    ('Alta', 'Transacción o compensación para reservar horario y crear tutoría.', 'Evitar inconsistencias si una operación falla a mitad del flujo.'),
    ('Alta', 'Revisar estrategia de sesión ante XSS y definir revocación.', 'Reducir el impacto de robo/reutilización de credenciales.'),
    ('Media', 'Rate limiter compartido entre instancias.', 'Mantener cuotas globales al escalar horizontalmente.'),
    ('Media', 'Observabilidad y monitoreo de errores/salud.', 'Diagnosticar disponibilidad y problemas en producción.'),
    ('Media', 'Pruebas con usuarios y ampliación de auditoría de accesibilidad.', 'Comprobar usabilidad real, más allá del cumplimiento automático.'),
    ('Baja', 'Separar servicios solo si volumen/equipos lo justifican.', 'Evitar complejidad prematura; actualmente el monolito es suficiente.'),
], [22*mm, 72*mm, 61*mm]), Spacer(1, 11), P('Cierre para la sustentación', 'H2Edu'), callout('“La decisión técnica central fue mantener una solución pequeña y desplegable, pero con responsabilidades separadas. La seguridad se aplica en el servidor, no solo en la interfaz; la reserva usa una actualización condicional para competir de forma segura; y la accesibilidad forma parte del flujo principal del producto. También identificamos mejoras concretas —como transacciones para reservas y sesiones más resistentes a XSS— para evolucionar el MVP.”'), Spacer(1, 11), P('Consejo de exposición: responde primero en una frase, explica el mecanismo con una pieza de código o flujo, y termina reconociendo el límite o mejora pendiente cuando corresponda. Esa precisión técnica suele ser más convincente que afirmar que el sistema es “100 % seguro”.', 'SmallEdu')]

# Enlaces visuales adicionales a la estructura del repo
story += [Spacer(1, 8), P('Rutas que conviene tener abiertas durante la demostración', 'H2Edu')]
for x in [
    '<font name="Courier">backend/src/app.js</font> — middleware y montaje de API.',
    '<font name="Courier">backend/src/middlewares/auth.middleware.js</font> — autenticación y permisos por rol.',
    '<font name="Courier">backend/src/controllers/tutorias.controller.js</font> — reserva condicional y estados.',
    '<font name="Courier">backend/src/validaciones/esquemas.js</font> — validaciones Zod.',
    '<font name="Courier">backend/src/models/Usuario.js</font> — hash bcrypt y esquema de usuario.',
    '<font name="Courier">backend/tests/auth.test.js</font> — ejemplos verificables de pruebas.',
]: story.append(bullet(x))


doc.build(story, onFirstPage=draw_page, onLaterPages=draw_page)
print(f'PDF creado: {OUTPUT}')
