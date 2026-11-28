/* =========================================================
   EduInclusiva — Lógica de la aplicación (sin dependencias)
   Los datos se guardan en el navegador (localStorage) para
   simular el backend en esta primera entrega.

   Accesibilidad en el código:
   - OPERABLE: navegación por hash con enlaces reales, gestión
     del foco al cambiar de vista, Escape cierra menús y diálogos,
     todo se activa con teclado (botones y enlaces nativos).
   - PERCEPTIBLE: título del documento por vista, mensajes de
     estado anunciados (role="status"), estados con texto e
     icono, nombres accesibles completos en botones repetidos.
   ========================================================= */
(function () {
    'use strict';

    /* ---------------------------------------------------------
       Utilidades
       --------------------------------------------------------- */
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    /** Crea elementos de forma segura (evita inyectar HTML con datos del usuario). */
    function h(tag, attrs = {}, ...children) {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs || {})) {
            if (value === null || value === undefined || value === false) continue;
            if (key === 'class') el.className = value;
            else if (key === 'text') el.textContent = value;
            else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
            else if (key === 'dataset') Object.assign(el.dataset, value);
            else el.setAttribute(key, value === true ? '' : value);
        }
        for (const child of children.flat(Infinity)) {
            if (child === null || child === undefined || child === false) continue;
            el.append(child instanceof Node ? child : document.createTextNode(String(child)));
        }
        return el;
    }
    const srOnly = (text) => h('span', { class: 'sr-only' }, text);
    const decorativo = (icono) => h('span', { 'aria-hidden': 'true' }, icono);
    const uid = (prefijo) => prefijo + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    /* Fechas */
    const pad = (n) => String(n).padStart(2, '0');
    function isoHoy(offsetDias = 0) {
        const d = new Date();
        d.setDate(d.getDate() + offsetDias);
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    function aFecha(iso, hora = '00:00') {
        const [y, m, d] = iso.split('-').map(Number);
        const [hh, mm] = hora.split(':').map(Number);
        return new Date(y, m - 1, d, hh, mm);
    }
    const fmtFechaObj = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    const fmtHoraObj = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true });
    const fmtFecha = (iso) => fmtFechaObj.format(aFecha(iso));
    const fmtHora = (hora) => fmtHoraObj.format(aFecha('2000-01-01', hora));
    const fmtFechaHora = (iso, hora) => `${fmtFecha(iso)}, ${fmtHora(hora)}`;
    const fmtDuracion = (min) => {
        const n = Number(min);
        if (n < 60) return `${n} minutos`;
        const horas = Math.floor(n / 60), resto = n % 60;
        return (horas === 1 ? '1 hora' : `${horas} horas`) + (resto ? ` y ${resto} minutos` : '');
    };
    const yaPaso = (iso, hora) => aFecha(iso, hora) < new Date();

    const ROLES = { estudiante: 'Estudiante', tutor: 'Tutor voluntario', admin: 'Administrador' };
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    /* ---------------------------------------------------------
       Almacenamiento (con respaldo en memoria si localStorage falla)
       --------------------------------------------------------- */
    function crearAlmacen(tipo) {
        const memoria = {};
        return {
            get(clave) {
                try { const v = window[tipo].getItem(clave); return v ? JSON.parse(v) : null; }
                catch (e) { return memoria[clave] ?? null; }
            },
            set(clave, valor) {
                memoria[clave] = valor;
                try { window[tipo].setItem(clave, JSON.stringify(valor)); } catch (e) { /* modo memoria */ }
            },
            remove(clave) {
                delete memoria[clave];
                try { window[tipo].removeItem(clave); } catch (e) { /* modo memoria */ }
            }
        };
    }
    // Los datos se comparten entre pestañas; la sesión es propia de cada pestaña,
    // así se puede tener un tutor y un estudiante abiertos al mismo tiempo.
    const storage = crearAlmacen('localStorage');
    const sesion = crearAlmacen('sessionStorage');
    const K_DATOS = 'eduinclusiva-datos-v1';
    const K_SESION = 'eduinclusiva-sesion';
    const K_AJUSTES = 'eduinclusiva-ajustes';

    /* ---------------------------------------------------------
       Datos de ejemplo
       --------------------------------------------------------- */
    function datosIniciales() {
        const pass = 'Demo1234';
        const usuarios = [
            { id: 'u-ana', nombre: 'Ana María Gómez', email: 'ana@eduinclusiva.co', password: pass, rol: 'estudiante', estado: 'activo',
              perfil: { nivel: 'Media (10.° y 11.°)', materias: 'Matemáticas, Lectura', bio: 'Me preparo para las pruebas Saber 11.', acc: ['Material en letra grande', 'Más tiempo en las actividades'], accOtro: '' } },
            { id: 'u-carlos', nombre: 'Carlos Mendoza', email: 'carlos@eduinclusiva.co', password: pass, rol: 'tutor', estado: 'activo',
              perfil: { nivel: 'Universitario', materias: 'Matemáticas básicas, Ciencias naturales', bio: 'Estudiante de Licenciatura en Matemáticas. Explico con ejemplos de la vida diaria.', acc: [], accOtro: '' } },
            { id: 'u-sofia', nombre: 'Sofía Restrepo', email: 'sofia@eduinclusiva.co', password: pass, rol: 'tutor', estado: 'activo',
              perfil: { nivel: 'Posgrado', materias: 'Lectura y escritura, Inglés', bio: 'Docente de lenguaje con experiencia en lengua de señas colombiana.', acc: [], accOtro: '' } },
            { id: 'u-juan', nombre: 'Juan Pérez', email: 'juan@eduinclusiva.co', password: pass, rol: 'estudiante', estado: 'activo',
              perfil: { nivel: 'Básica secundaria', materias: 'Matemáticas', bio: '', acc: ['Compatibilidad con lector de pantalla'], accOtro: '' } },
            { id: 'u-pedro', nombre: 'Pedro Gil', email: 'pedro@eduinclusiva.co', password: pass, rol: 'estudiante', estado: 'suspendido',
              perfil: { nivel: '', materias: '', bio: '', acc: [], accOtro: '' } },
            { id: 'u-admin', nombre: 'Administración EduInclusiva', email: 'admin@eduinclusiva.co', password: pass, rol: 'admin', estado: 'activo',
              perfil: { nivel: '', materias: '', bio: '', acc: [], accOtro: '' } }
        ];
        const horarios = [
            { id: 's-1', tutorId: 'u-sofia', materia: 'Lectura y escritura', fecha: isoHoy(1), hora: '10:00', duracion: 60, modalidad: 'Virtual', estado: 'disponible' },
            { id: 's-2', tutorId: 'u-carlos', materia: 'Matemáticas básicas', fecha: isoHoy(2), hora: '16:00', duracion: 60, modalidad: 'Virtual', estado: 'disponible' },
            { id: 's-3', tutorId: 'u-carlos', materia: 'Ciencias naturales', fecha: isoHoy(3), hora: '10:00', duracion: 90, modalidad: 'Presencial', estado: 'disponible' },
            { id: 's-4', tutorId: 'u-sofia', materia: 'Inglés', fecha: isoHoy(4), hora: '17:00', duracion: 60, modalidad: 'Virtual', estado: 'disponible' },
            { id: 's-5', tutorId: 'u-carlos', materia: 'Matemáticas básicas', fecha: isoHoy(5), hora: '15:00', duracion: 60, modalidad: 'Presencial', estado: 'disponible' },
            { id: 's-6', tutorId: 'u-sofia', materia: 'Lectura y escritura', fecha: isoHoy(6), hora: '09:00', duracion: 60, modalidad: 'Virtual', estado: 'reservado' }
        ];
        const t = (id, slotId, tutorId, estudianteId, materia, dias, hora, duracion, modalidad, estado) =>
            ({ id, slotId, tutorId, estudianteId, materia, fecha: isoHoy(dias), hora, duracion, modalidad, estado });
        const tutorias = [
            t('t-1', null, 'u-carlos', 'u-ana', 'Matemáticas básicas', -14, '16:00', 60, 'Virtual', 'realizada'),
            t('t-2', null, 'u-sofia', 'u-ana', 'Lectura y escritura', -10, '10:00', 60, 'Virtual', 'cancelada'),
            t('t-3', null, 'u-carlos', 'u-ana', 'Matemáticas básicas', -7, '16:00', 60, 'Virtual', 'realizada'),
            t('t-4', null, 'u-carlos', 'u-juan', 'Matemáticas básicas', -3, '14:00', 90, 'Presencial', 'realizada'),
            t('t-5', null, 'u-carlos', 'u-juan', 'Ciencias naturales', -1, '11:00', 60, 'Virtual', 'agendada'),
            t('t-6', 's-6', 'u-sofia', 'u-ana', 'Lectura y escritura', 6, '09:00', 60, 'Virtual', 'agendada')
        ];
        const ahora = Date.now();
        const m = (de, para, texto, minutosAtras) => ({ id: uid('m'), de, para, texto, fecha: new Date(ahora - minutosAtras * 60000).toISOString() });
        const mensajes = [
            m('u-carlos', 'u-ana', 'Hola, ¿tienes alguna duda sobre el temario?', 1500),
            m('u-ana', 'u-carlos', 'Hola Carlos, todo claro por ahora. ¡Gracias!', 1440),
            m('u-sofia', 'u-ana', 'Hola Ana. Para la próxima sesión te enviaré la lectura en letra grande.', 300),
            m('u-carlos', 'u-juan', 'Juan, recuerda repasar fracciones antes de la clase.', 2000)
        ];
        return { usuarios, horarios, tutorias, mensajes };
    }

    let db = storage.get(K_DATOS);
    if (!db || !Array.isArray(db.usuarios)) { db = datosIniciales(); storage.set(K_DATOS, db); }
    const guardar = () => storage.set(K_DATOS, db);
    /** Vuelve a leer los datos guardados (otra pestaña pudo cambiarlos). */
    function recargar() {
        const d = storage.get(K_DATOS);
        if (d && Array.isArray(d.usuarios)) db = d;
    }
    const buscarPorId = (coleccion, id) => db[coleccion].find((x) => x.id === id);
    storage.remove(K_SESION); // limpia la sesión compartida de la versión anterior

    const usuarioPorId = (id) => db.usuarios.find((u) => u.id === id);
    const usuarioActual = () => usuarioPorId(sesion.get(K_SESION));
    const nombreCorto = (u) => (u ? u.nombre.split(' ')[0] : '');
    const iniciales = (u) => u.nombre.split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

    /* ---------------------------------------------------------
       Mensajes de estado (PERCEPTIBLE / OPERABLE)
       Se anuncian por role="status" y permanecen hasta que el
       usuario los cierra o cambia de vista (sin límite de tiempo).
       --------------------------------------------------------- */
    const estado = $('#estado');
    function setStatus(texto, tipo = 'info') {
        estado.className = 'status status--' + tipo;
        estado.replaceChildren(
            h('p', {}, decorativo(tipo === 'exito' ? '✓ ' : tipo === 'error' ? '⚠ ' : 'ℹ '), texto.replace(/\.\.$/, '.')),
            h('button', { type: 'button', class: 'btn btn--ghost btn--small', onclick: clearStatus }, 'Cerrar mensaje')
        );
    }
    function clearStatus() { estado.replaceChildren(); estado.className = 'status'; }

    /* ---------------------------------------------------------
       Diálogo de confirmación (OPERABLE: <dialog> nativo; Escape
       cancela y el foco vuelve al control que lo abrió)
       --------------------------------------------------------- */
    const dialogo = $('#dialogo');
    function confirmar({ titulo, contenido, textoConfirmar = 'Confirmar', peligro = false }) {
        return new Promise((resolve) => {
            const opener = document.activeElement;
            $('#dialogo-titulo').textContent = titulo;
            $('#dialogo-texto').replaceChildren(contenido);
            const btnOk = $('#dialogo-confirmar');
            btnOk.textContent = textoConfirmar;
            btnOk.className = 'btn ' + (peligro ? 'btn--danger' : 'btn--primary');
            const cerrar = (valor) => {
                btnOk.removeEventListener('click', ok);
                $('#dialogo-cancelar').removeEventListener('click', cancel);
                dialogo.removeEventListener('cancel', cancel);
                if (dialogo.open) dialogo.close();
                if (opener && document.contains(opener)) opener.focus();
                resolve(valor);
            };
            const ok = () => cerrar(true);
            const cancel = (e) => { if (e) e.preventDefault(); cerrar(false); };
            btnOk.addEventListener('click', ok);
            $('#dialogo-cancelar').addEventListener('click', cancel);
            dialogo.addEventListener('cancel', cancel);
            dialogo.showModal();
            $('#dialogo-cancelar').focus();
        });
    }
    const detalle = (pares) => h('dl', {}, pares.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));

    /* ---------------------------------------------------------
       Validación de formularios
       --------------------------------------------------------- */
    function limpiarErrores(form) {
        $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
        $$('.field__error', form).forEach((el) => { el.hidden = true; el.textContent = ''; });
        const resumen = $('.error-summary', form);
        if (resumen) { resumen.hidden = true; resumen.replaceChildren(); }
    }
    /** errores: [{ id: 'campo', msg: 'texto' }] */
    function mostrarErrores(form, errores) {
        limpiarErrores(form);
        if (!errores.length) return true;
        errores.forEach(({ id, msg }) => {
            const campo = document.getElementById(id);
            const err = document.getElementById(id + '-error') || document.getElementById(id.replace(/-(estudiante|tutor)$/, '') + '-error');
            if (campo) campo.setAttribute('aria-invalid', 'true');
            if (err) { err.textContent = msg; err.hidden = false; }
        });
        const resumen = $('.error-summary', form);
        if (resumen) {
            resumen.append(
                h('h3', {}, errores.length === 1 ? 'Hay 1 error en el formulario:' : `Hay ${errores.length} errores en el formulario:`),
                h('ul', {}, errores.map(({ id, msg }) =>
                    h('li', {}, h('a', { href: '#' + id, onclick: (e) => { e.preventDefault(); document.getElementById(id).focus(); } }, msg))
                ))
            );
            resumen.hidden = false;
            resumen.focus();
        } else {
            document.getElementById(errores[0].id).focus();
        }
        return false;
    }

    /* ---------------------------------------------------------
       Rutas y vistas
       --------------------------------------------------------- */
    const RUTAS = {
        inicio: { acceso: 'todos', render: renderInicio },
        acceso: { acceso: 'anonimo', render: () => {} },
        perfil: { acceso: 'autenticado', render: renderPerfil },
        disponibilidad: { acceso: 'tutor', render: renderDisponibilidad },
        agendar: { acceso: 'estudiante', render: renderAgendar },
        mensajes: { acceso: 'autenticado', render: renderMensajes },
        buscar: { acceso: 'autenticado', render: renderBuscar },
        historial: { acceso: 'autenticado', render: renderHistorial },
        admin: { acceso: 'admin', render: renderAdmin }
    };
    const rutaInicial = (u) => (!u ? 'inicio' : u.rol === 'tutor' ? 'disponibilidad' : u.rol === 'estudiante' ? 'agendar' : 'admin');
    let rutaActual = null;
    let rutaPendiente = null;
    let ignorarHash = false;

    const rutaDelHash = () => decodeURIComponent(location.hash.replace(/^#/, ''));

    function puedeVer(ruta, u) {
        const req = RUTAS[ruta].acceso;
        if (req === 'todos') return true;
        if (req === 'anonimo') return !u;
        if (!u) return false;
        if (req === 'autenticado') return true;
        return u.rol === req;
    }

    /** Navega a una ruta (actualiza la URL sin perder el historial del navegador). */
    function ir(ruta, opciones = {}) {
        if (location.hash !== '#' + ruta) { ignorarHash = true; location.hash = ruta; }
        mostrarVista(ruta, opciones);
    }

    function mostrarVista(ruta, { foco = true, conservarEstado = false } = {}) {
        if (!RUTAS[ruta]) return;
        recargar();
        const u = usuarioActual();
        if (!conservarEstado) clearStatus();

        if (!puedeVer(ruta, u)) {
            if (!u) {
                rutaPendiente = ruta;
                ir('acceso', { foco, conservarEstado: true });
                setStatus('Inicia sesión para acceder a esa sección.', 'info');
            } else if (ruta === 'acceso') {
                ir(rutaInicial(u), { foco, conservarEstado: true });
            } else {
                ir('inicio', { foco, conservarEstado: true });
                setStatus('Tu rol no tiene acceso a esa sección.', 'error');
            }
            return;
        }

        rutaActual = ruta;
        $$('.view').forEach((v) => { v.hidden = v.id !== 'seccion-' + ruta; });
        const vista = $('#seccion-' + ruta);
        const titulo = vista.dataset.title;
        // PERCEPTIBLE/OPERABLE 2.4.2: título de página descriptivo y único
        $('#titulo-pagina').textContent = titulo;
        document.title = `${titulo} — EduInclusiva`;
        // Indica la sección actual a tecnologías de asistencia
        $$('.nav-link').forEach((a) => {
            if (a.dataset.route === ruta) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        RUTAS[ruta].render();
        cerrarMenu(false);
        // OPERABLE 2.4.3: el foco va al título de la nueva vista
        if (foco) $('#titulo-pagina').focus();
    }

    window.addEventListener('hashchange', () => {
        if (ignorarHash) { ignorarHash = false; return; }
        const ruta = rutaDelHash();
        if (ruta === 'ayuda') { abrirAyuda(); return; }
        if (RUTAS[ruta]) mostrarVista(ruta);
    });

    /* ---------------------------------------------------------
       Interfaz general: menú, usuario, ajustes, ayuda
       --------------------------------------------------------- */
    function actualizarInterfaz() {
        const u = usuarioActual();
        $$('#lista-navegacion li[data-visible]').forEach((li) => {
            const v = li.dataset.visible;
            li.hidden = !(v === 'anonimo' ? !u : v === 'autenticado' ? !!u : u && u.rol === v);
        });
        $('#user-name').textContent = u ? u.nombre : 'Visitante';
        $('#user-role').textContent = u ? ROLES[u.rol] : 'Sin sesión';
        $('#user-avatar').textContent = u ? iniciales(u) : '?';
        $('#btn-salir').hidden = !u;
    }

    const btnMenu = $('#btn-menu');
    const menu = $('#menu-principal');
    function abrirMenu() {
        menu.classList.add('is-open');
        btnMenu.setAttribute('aria-expanded', 'true');
        const primero = $('.nav-link', menu);
        if (primero) primero.focus();
    }
    function cerrarMenu(devolverFoco = true) {
        if (!menu.classList.contains('is-open')) return;
        menu.classList.remove('is-open');
        btnMenu.setAttribute('aria-expanded', 'false');
        if (devolverFoco) btnMenu.focus();
    }
    btnMenu.addEventListener('click', () => (menu.classList.contains('is-open') ? cerrarMenu() : abrirMenu()));

    const btnAjustes = $('#btn-ajustes');
    const panelAjustes = $('#panel-ajustes');
    function toggleAjustes(abrir) {
        panelAjustes.hidden = !abrir;
        btnAjustes.setAttribute('aria-expanded', String(abrir));
        if (abrir) $('input', panelAjustes).focus();
    }
    btnAjustes.addEventListener('click', () => toggleAjustes(panelAjustes.hidden));
    $('#btn-cerrar-ajustes').addEventListener('click', () => { toggleAjustes(false); btnAjustes.focus(); });
    document.addEventListener('click', (e) => {
        if (!panelAjustes.hidden && !e.target.closest('.disclosure')) toggleAjustes(false);
    });

    // OPERABLE 2.1.2: Escape cierra menús y paneles (el foco nunca queda atrapado)
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (!panelAjustes.hidden) { toggleAjustes(false); btnAjustes.focus(); }
        else if (menu.classList.contains('is-open')) cerrarMenu();
    });

    // Ajustes de visualización persistentes
    const ajustes = Object.assign({ tamano: 'normal', contraste: false, movimiento: false, enlaces: false }, storage.get(K_AJUSTES) || {});
    function aplicarAjustes() {
        const root = document.documentElement;
        root.classList.toggle('texto-grande', ajustes.tamano === 'grande');
        root.classList.toggle('texto-muy-grande', ajustes.tamano === 'muy-grande');
        root.classList.toggle('alto-contraste', ajustes.contraste);
        root.classList.toggle('sin-movimiento', ajustes.movimiento);
        root.classList.toggle('subrayar-enlaces', ajustes.enlaces);
        $$('input[name="tamano-texto"]').forEach((r) => { r.checked = r.value === ajustes.tamano; });
        $('#ajuste-contraste').checked = ajustes.contraste;
        $('#ajuste-movimiento').checked = ajustes.movimiento;
        $('#ajuste-enlaces').checked = ajustes.enlaces;
        storage.set(K_AJUSTES, ajustes);
    }
    $$('input[name="tamano-texto"]').forEach((r) => r.addEventListener('change', () => { ajustes.tamano = r.value; aplicarAjustes(); }));
    $('#ajuste-contraste').addEventListener('change', (e) => { ajustes.contraste = e.target.checked; aplicarAjustes(); });
    $('#ajuste-movimiento').addEventListener('change', (e) => { ajustes.movimiento = e.target.checked; aplicarAjustes(); });
    $('#ajuste-enlaces').addEventListener('change', (e) => { ajustes.enlaces = e.target.checked; aplicarAjustes(); });

    // Ayuda
    const dialogoAyuda = $('#dialogo-ayuda');
    let openerAyuda = null;
    function abrirAyuda() {
        openerAyuda = document.activeElement;
        if (!dialogoAyuda.open) dialogoAyuda.showModal();
        $('#ayuda-cerrar').focus();
    }
    dialogoAyuda.addEventListener('close', () => {
        if (rutaDelHash() === 'ayuda' && rutaActual) { ignorarHash = true; location.hash = rutaActual; }
        if (openerAyuda && document.contains(openerAyuda)) openerAyuda.focus();
    });
    $('#ayuda-cerrar').addEventListener('click', () => dialogoAyuda.close());
    $('#link-ayuda').addEventListener('click', (e) => { e.preventDefault(); abrirAyuda(); });

    // Enlace "saltar al contenido": mueve el foco sin activar el enrutador
    $('#skip-link').addEventListener('click', (e) => { e.preventDefault(); $('#contenido').focus(); });
    // Enlace "saltar al menú": en celular abre el menú; en computador enfoca la primera opción
    $('#skip-menu').addEventListener('click', (e) => {
        e.preventDefault();
        if (getComputedStyle(btnMenu).display !== 'none') abrirMenu();
        else { const a = $$('.nav-link', menu).find((x) => x.offsetParent !== null); if (a) a.focus(); }
    });

    // OPERABLE 2.4.3: el panel de ajustes se cierra cuando el foco sale de él con Tab,
    // así el foco nunca queda detrás de un panel que sigue abierto (2.4.11).
    $('.disclosure').addEventListener('focusout', (e) => {
        if (!panelAjustes.hidden && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleAjustes(false);
    });

    // Altura real del encabezado (cambia con el tamaño de texto) para el menú fijo y el scroll-margin
    const topbar = $('.topbar');
    const medirTopbar = () => document.documentElement.style.setProperty('--alto-topbar', topbar.offsetHeight + 'px');
    if ('ResizeObserver' in window) new ResizeObserver(medirTopbar).observe(topbar);
    medirTopbar();

    /* OPERABLE 2.1.1 + orden lógico: las tablas y el chat solo son una parada de Tab
       cuando tienen contenido que desplazar; si todo cabe, no agregan paradas vacías. */
    function ajustarRegionesDesplazables() {
        $$('.table-wrap, #registro-mensajes').forEach((el) => {
            const desborda = el.offsetParent !== null && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
            if (desborda) el.setAttribute('tabindex', '0'); else el.removeAttribute('tabindex');
        });
    }
    let ajustePendiente = false;
    const programarAjuste = () => {
        if (ajustePendiente) return;
        ajustePendiente = true;
        requestAnimationFrame(() => { ajustePendiente = false; ajustarRegionesDesplazables(); });
    };
    new MutationObserver(programarAjuste).observe($('#contenido'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', programarAjuste);

    // Mostrar / ocultar contraseña (OPERABLE + 3.3.8 autenticación accesible: se permite pegar)
    $$('.js-toggle-password').forEach((btn) => btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        const mostrar = input.type === 'password';
        input.type = mostrar ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(mostrar));
        btn.textContent = mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña';
    }));

    /* ---------------------------------------------------------
       INICIO
       --------------------------------------------------------- */
    function renderInicio() {
        const u = usuarioActual();
        const cta = $('#hero-cta');
        cta.replaceChildren(u
            ? h('a', { href: '#' + rutaInicial(u), class: 'btn btn--light' }, u.rol === 'tutor' ? 'Publicar mi disponibilidad' : u.rol === 'estudiante' ? 'Agendar una tutoría' : 'Ir al panel administrativo')
            : h('a', { href: '#acceso', class: 'btn btn--light' }, 'Crear una cuenta o ingresar'));
    }

    /* ---------------------------------------------------------
       ACCESO: inicio de sesión y registro
       --------------------------------------------------------- */
    function iniciarSesion(u, mensaje) {
        sesion.set(K_SESION, u.id);
        actualizarInterfaz();
        const destino = rutaPendiente && puedeVer(rutaPendiente, u) ? rutaPendiente : rutaInicial(u);
        rutaPendiente = null;
        ir(destino);
        setStatus(mensaje, 'exito');
    }

    $('#form-login').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = $('#login-email').value.trim().toLowerCase();
        const password = $('#login-password').value;
        const errores = [];
        if (!email) errores.push({ id: 'login-email', msg: 'Escribe tu correo electrónico.' });
        else if (!EMAIL_RE.test(email)) errores.push({ id: 'login-email', msg: 'El correo no tiene un formato válido. Ejemplo: nombre@correo.com' });
        if (!password) errores.push({ id: 'login-password', msg: 'Escribe tu contraseña.' });
        if (!mostrarErrores(form, errores)) return;

        const u = db.usuarios.find((x) => x.email.toLowerCase() === email);
        if (!u || u.password !== password) {
            mostrarErrores(form, [{ id: 'login-password', msg: 'El correo o la contraseña no coinciden. Revisa e inténtalo de nuevo.' }]);
            return;
        }
        if (u.estado !== 'activo') {
            mostrarErrores(form, [{ id: 'login-email', msg: 'Esta cuenta está suspendida. Comunícate con la administración.' }]);
            return;
        }
        form.reset();
        iniciarSesion(u, `Hola, ${nombreCorto(u)}. Iniciaste sesión como ${ROLES[u.rol].toLowerCase()}.`);
    });

    $('#form-registro').addEventListener('submit', (e) => {
        e.preventDefault();
        recargar();
        const form = e.currentTarget;
        const nombre = $('#reg-nombre').value.trim().replace(/\s+/g, ' ');
        const email = $('#reg-email').value.trim().toLowerCase();
        const password = $('#reg-password').value;
        const rol = ($('input[name="rol"]:checked', form) || {}).value;
        const errores = [];
        if (nombre.length < 3) errores.push({ id: 'reg-nombre', msg: 'Escribe tu nombre completo (mínimo 3 letras).' });
        if (!email) errores.push({ id: 'reg-email', msg: 'Escribe tu correo electrónico.' });
        else if (!EMAIL_RE.test(email)) errores.push({ id: 'reg-email', msg: 'El correo no tiene un formato válido. Ejemplo: nombre@correo.com' });
        else if (db.usuarios.some((x) => x.email.toLowerCase() === email)) errores.push({ id: 'reg-email', msg: 'Ya existe una cuenta con ese correo. Puedes iniciar sesión.' });
        if (!rol) errores.push({ id: 'reg-rol-estudiante', msg: 'Elige si participarás como estudiante o como tutor.' });
        if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
            errores.push({ id: 'reg-password', msg: 'La contraseña debe tener mínimo 8 caracteres, con al menos una letra y un número.' });
        }
        if (!mostrarErrores(form, errores)) return;

        const u = { id: uid('u'), nombre, email, password, rol, estado: 'activo', perfil: { nivel: '', materias: '', bio: '', acc: [], accOtro: '' } };
        db.usuarios.push(u);
        guardar();
        form.reset();
        rutaPendiente = 'perfil';
        iniciarSesion(u, `Cuenta creada. Bienvenido o bienvenida, ${nombreCorto(u)}. Completa tu perfil académico.`);
    });

    $('#btn-salir').addEventListener('click', () => {
        sesion.remove(K_SESION);
        contactoSeleccionado = null;
        actualizarInterfaz();
        ir('inicio');
        setStatus('Cerraste sesión correctamente.', 'info');
    });

    /* ---------------------------------------------------------
       PERFIL ACADÉMICO
       --------------------------------------------------------- */
    function renderPerfil() {
        const u = usuarioActual();
        const form = $('#form-perfil');
        limpiarErrores(form);
        $('#perfil-nombre').value = u.nombre;
        $('#perfil-email').value = u.email;
        $('#perfil-rol').value = ROLES[u.rol];
        $('#perfil-nivel').value = u.perfil.nivel || '';
        $('#perfil-materias-label').textContent = u.rol === 'tutor' ? 'Materias que enseñas' : 'Materias de interés';
        $('#perfil-materias').value = u.perfil.materias || '';
        $('#perfil-bio').value = u.perfil.bio || '';
        $$('input[name="acc"]', form).forEach((c) => { c.checked = (u.perfil.acc || []).includes(c.value); });
        $('#perfil-acc-otro').value = u.perfil.accOtro || '';
    }

    $('#form-perfil').addEventListener('submit', (e) => {
        e.preventDefault();
        recargar();
        const form = e.currentTarget;
        const u = usuarioActual();
        const nombre = $('#perfil-nombre').value.trim().replace(/\s+/g, ' ');
        const email = $('#perfil-email').value.trim().toLowerCase();
        const errores = [];
        if (nombre.length < 3) errores.push({ id: 'perfil-nombre', msg: 'Escribe tu nombre completo (mínimo 3 letras).' });
        if (!EMAIL_RE.test(email)) errores.push({ id: 'perfil-email', msg: 'El correo no tiene un formato válido. Ejemplo: nombre@correo.com' });
        else if (db.usuarios.some((x) => x.id !== u.id && x.email.toLowerCase() === email)) errores.push({ id: 'perfil-email', msg: 'Otra cuenta ya usa ese correo.' });
        if (!mostrarErrores(form, errores)) return;

        u.nombre = nombre;
        u.email = email;
        u.perfil = {
            nivel: $('#perfil-nivel').value,
            materias: $('#perfil-materias').value.trim(),
            bio: $('#perfil-bio').value.trim(),
            acc: $$('input[name="acc"]:checked', form).map((c) => c.value),
            accOtro: $('#perfil-acc-otro').value.trim()
        };
        guardar();
        actualizarInterfaz();
        setStatus('Tu perfil académico se guardó correctamente.', 'exito');
    });

    /* ---------------------------------------------------------
       DISPONIBILIDAD HORARIA (tutor)
       --------------------------------------------------------- */
    const badge = (tipo, icono, texto) => h('span', { class: 'badge badge--' + tipo }, decorativo(icono), texto);
    const BADGE_SLOT = { disponible: ['info', '○', 'Disponible'], reservado: ['exito', '●', 'Reservado'] };
    const BADGE_TUTORIA = { realizada: ['exito', '✓', 'Realizada'], agendada: ['info', '🕒', 'Agendada'], cancelada: ['peligro', '✕', 'Cancelada'] };

    function renderDisponibilidad() {
        const u = usuarioActual();
        $('#slot-fecha').min = isoHoy();
        const mios = db.horarios
            .filter((s) => s.tutorId === u.id && !yaPaso(s.fecha, s.hora))
            .sort((a, b) => aFecha(a.fecha, a.hora) - aFecha(b.fecha, b.hora));
        const tbody = $('#tabla-slots');
        tbody.replaceChildren(...mios.map((s) => {
            const reserva = db.tutorias.find((t) => t.slotId === s.id && t.estado === 'agendada');
            const estudiante = reserva ? usuarioPorId(reserva.estudianteId) : null;
            const descripcion = `${s.materia}, ${fmtFechaHora(s.fecha, s.hora)}`;
            return h('tr', {},
                h('th', { scope: 'row' }, s.materia),
                h('td', {}, fmtFechaHora(s.fecha, s.hora), h('br'), h('span', { class: 'muted' }, fmtDuracion(s.duracion))),
                h('td', {}, s.modalidad),
                h('td', {}, badge(...BADGE_SLOT[s.estado]), estudiante ? h('div', { class: 'muted' }, 'con ' + estudiante.nombre) : null),
                h('td', { class: 'acciones' }, s.estado === 'disponible'
                    ? h('button', { type: 'button', class: 'btn btn--danger btn--small', onclick: () => eliminarHorario(s) }, 'Eliminar', srOnly(' horario de ' + descripcion))
                    : h('span', { class: 'muted' }, 'Reservado', srOnly(': no se puede eliminar')))
            );
        }));
        $('#slots-vacio').hidden = mios.length > 0;
        tbody.closest('.table-wrap').hidden = mios.length === 0;
    }

    async function eliminarHorario(s) {
        const ok = await confirmar({
            titulo: '¿Eliminar este horario?',
            contenido: detalle([['Materia', s.materia], ['Fecha', fmtFecha(s.fecha)], ['Hora', fmtHora(s.hora)]]),
            textoConfirmar: 'Sí, eliminar', peligro: true
        });
        if (!ok) return;
        recargar();
        const actual = buscarPorId('horarios', s.id);
        if (actual && actual.estado !== 'disponible') {
            renderDisponibilidad();
            setStatus('No se pudo eliminar: un estudiante acaba de reservar ese horario.', 'error');
            enfocar('#titulo-mis-slots');
            return;
        }
        db.horarios = db.horarios.filter((x) => x.id !== s.id);
        guardar();
        renderDisponibilidad();
        setStatus(`Se eliminó el horario de ${s.materia} del ${fmtFechaHora(s.fecha, s.hora)}.`, 'exito');
        enfocar('#titulo-mis-slots');
    }

    $('#form-slot').addEventListener('submit', (e) => {
        e.preventDefault();
        recargar();
        const form = e.currentTarget;
        const u = usuarioActual();
        const materia = $('#slot-materia').value.trim();
        const fecha = $('#slot-fecha').value;
        const hora = $('#slot-hora').value;
        const errores = [];
        if (materia.length < 3) errores.push({ id: 'slot-materia', msg: 'Escribe la materia de la tutoría.' });
        if (!fecha) errores.push({ id: 'slot-fecha', msg: 'Elige la fecha de la tutoría.' });
        else if (fecha < isoHoy()) errores.push({ id: 'slot-fecha', msg: 'La fecha no puede ser anterior a hoy.' });
        if (!hora) errores.push({ id: 'slot-hora', msg: 'Elige la hora de inicio.' });
        else if (fecha && yaPaso(fecha, hora)) errores.push({ id: 'slot-hora', msg: 'Esa hora ya pasó. Elige una hora posterior.' });
        else if (fecha && db.horarios.some((s) => s.tutorId === u.id && s.fecha === fecha && s.hora === hora)) {
            errores.push({ id: 'slot-hora', msg: 'Ya publicaste un horario en esa fecha y hora.' });
        }
        if (!mostrarErrores(form, errores)) return;

        const s = {
            id: uid('s'), tutorId: u.id, materia, fecha, hora,
            duracion: Number($('#slot-duracion').value),
            modalidad: $('input[name="modalidad"]:checked', form).value,
            estado: 'disponible'
        };
        db.horarios.push(s);
        guardar();
        $('#slot-fecha').value = '';
        $('#slot-hora').value = '';
        renderDisponibilidad();
        setStatus(`Horario publicado: ${materia}, ${fmtFechaHora(fecha, hora)}.`, 'exito');
    });

    /* ---------------------------------------------------------
       AGENDAR TUTORÍA (estudiante)
       --------------------------------------------------------- */
    function horariosDisponibles() {
        return db.horarios
            .filter((s) => s.estado === 'disponible' && !yaPaso(s.fecha, s.hora))
            .filter((s) => { const t = usuarioPorId(s.tutorId); return t && t.estado === 'activo'; })
            .sort((a, b) => aFecha(a.fecha, a.hora) - aFecha(b.fecha, b.hora));
    }

    function renderAgendar() {
        const u = usuarioActual();
        const todos = horariosDisponibles();
        // Opciones del filtro de materias
        const selMateria = $('#filtro-materia');
        const actual = selMateria.value;
        const materias = [...new Set(todos.map((s) => s.materia))].sort((a, b) => a.localeCompare(b, 'es'));
        selMateria.replaceChildren(h('option', { value: '' }, 'Todas las materias'), ...materias.map((m) => h('option', { value: m }, m)));
        selMateria.value = materias.includes(actual) ? actual : '';

        const fMat = selMateria.value, fMod = $('#filtro-modalidad').value;
        const lista = todos.filter((s) => (!fMat || s.materia === fMat) && (!fMod || s.modalidad === fMod));
        $('#conteo-disponibles').textContent = lista.length === 1 ? '1 horario disponible.' : `${lista.length} horarios disponibles.`;
        $('#lista-disponibles').replaceChildren(...lista.map((s) => {
            const tutor = usuarioPorId(s.tutorId);
            return h('li', { class: 'card' },
                h('h3', {}, s.materia),
                h('ul', { class: 'card__meta' },
                    h('li', {}, h('strong', {}, 'Tutor: '), tutor.nombre),
                    h('li', {}, h('strong', {}, 'Fecha: '), fmtFecha(s.fecha)),
                    h('li', {}, h('strong', {}, 'Hora: '), `${fmtHora(s.hora)} (${fmtDuracion(s.duracion)})`),
                    h('li', {}, h('strong', {}, 'Modalidad: '), s.modalidad)
                ),
                // OPERABLE 2.4.4 / 2.5.3: el nombre accesible empieza con el texto visible
                h('button', { type: 'button', class: 'btn btn--primary', onclick: () => agendar(s) },
                    'Agendar', srOnly(` tutoría de ${s.materia} con ${tutor.nombre}, ${fmtFechaHora(s.fecha, s.hora)}`))
            );
        }));

        // Próximas tutorías del estudiante
        const proximas = db.tutorias
            .filter((t) => t.estudianteId === u.id && t.estado === 'agendada' && !yaPaso(t.fecha, t.hora))
            .sort((a, b) => aFecha(a.fecha, a.hora) - aFecha(b.fecha, b.hora));
        $('#lista-proximas').replaceChildren(...proximas.map((t) => {
            const tutor = usuarioPorId(t.tutorId);
            const desc = `${t.materia} con ${tutor.nombre}, ${fmtFechaHora(t.fecha, t.hora)}`;
            return h('li', {},
                h('div', {}, h('strong', {}, t.materia), h('br'),
                    h('span', { class: 'muted' }, `${fmtFechaHora(t.fecha, t.hora)} · ${tutor.nombre} · ${t.modalidad}`)),
                h('div', {},
                    h('button', { type: 'button', class: 'btn btn--secondary btn--small', onclick: () => { contactoSeleccionado = tutor.id; ir('mensajes'); } },
                        'Escribir', srOnly(' a ' + tutor.nombre)),
                    ' ',
                    h('button', { type: 'button', class: 'btn btn--danger btn--small', onclick: () => cancelarTutoria(t, () => { renderAgendar(); enfocar('#titulo-proximas'); }) },
                        'Cancelar', srOnly(' tutoría de ' + desc))
                )
            );
        }));
        $('#proximas-vacio').hidden = proximas.length > 0;
    }
    $('#filtro-materia').addEventListener('change', renderAgendar);
    $('#filtro-modalidad').addEventListener('change', renderAgendar);

    async function agendar(s, despues = () => { renderAgendar(); enfocar('#titulo-proximas'); }) {
        const tutor = usuarioPorId(s.tutorId);
        const ok = await confirmar({
            titulo: 'Confirmar tutoría',
            contenido: h('div', {},
                h('p', {}, 'Vas a reservar esta tutoría:'),
                detalle([['Materia', s.materia], ['Tutor', tutor.nombre], ['Fecha', fmtFecha(s.fecha)], ['Hora', `${fmtHora(s.hora)} (${fmtDuracion(s.duracion)})`], ['Modalidad', s.modalidad]])),
            textoConfirmar: 'Sí, agendar'
        });
        if (!ok) return;
        recargar();
        const u = usuarioActual();
        s = buscarPorId('horarios', s.id);
        if (!s || s.estado !== 'disponible') {
            despues();
            setStatus('Ese horario ya no está disponible: otro estudiante lo reservó o el tutor lo eliminó.', 'error');
            return;
        }
        s.estado = 'reservado';
        db.tutorias.push({ id: uid('t'), slotId: s.id, tutorId: s.tutorId, estudianteId: u.id, materia: s.materia, fecha: s.fecha, hora: s.hora, duracion: s.duracion, modalidad: s.modalidad, estado: 'agendada' });
        guardar();
        despues();
        setStatus(`Tutoría agendada: ${s.materia} con ${tutor.nombre}, ${fmtFechaHora(s.fecha, s.hora)}.`, 'exito');
    }

    async function cancelarTutoria(t, despues) {
        const tutor = usuarioPorId(t.tutorId), est = usuarioPorId(t.estudianteId);
        const ok = await confirmar({
            titulo: '¿Cancelar esta tutoría?',
            contenido: detalle([['Materia', t.materia], ['Estudiante', est ? est.nombre : '—'], ['Tutor', tutor ? tutor.nombre : '—'], ['Fecha', fmtFechaHora(t.fecha, t.hora)]]),
            textoConfirmar: 'Sí, cancelar tutoría', peligro: true
        });
        if (!ok) return;
        recargar();
        t = buscarPorId('tutorias', t.id) || t;
        t.estado = 'cancelada';
        const slot = db.horarios.find((s) => s.id === t.slotId);
        if (slot && !yaPaso(slot.fecha, slot.hora)) slot.estado = 'disponible';
        guardar();
        despues();
        setStatus(`Se canceló la tutoría de ${t.materia} del ${fmtFechaHora(t.fecha, t.hora)}.`, 'info');
    }

    /** Mueve el foco a un título después de una acción que elimina el control activo. */
    function enfocar(selector) {
        const el = $(selector);
        if (!el) return;
        el.setAttribute('tabindex', '-1');
        el.focus();
    }

    /* ---------------------------------------------------------
       MENSAJERÍA
       --------------------------------------------------------- */
    let contactoSeleccionado = null;
    const mensajesMostrados = new Set();

    function contactosDe(u) {
        const ids = new Set();
        db.mensajes.forEach((m) => { if (m.de === u.id) ids.add(m.para); if (m.para === u.id) ids.add(m.de); });
        db.tutorias.forEach((t) => { if (t.estudianteId === u.id) ids.add(t.tutorId); if (t.tutorId === u.id) ids.add(t.estudianteId); });
        if (u.rol === 'estudiante') db.usuarios.filter((x) => x.rol === 'tutor').forEach((x) => ids.add(x.id));
        if (u.rol === 'admin') db.usuarios.filter((x) => x.rol !== 'admin').forEach((x) => ids.add(x.id));
        if (contactoSeleccionado) ids.add(contactoSeleccionado);
        ids.delete(u.id);
        const ultimo = (id) => db.mensajes.filter((m) => (m.de === u.id && m.para === id) || (m.de === id && m.para === u.id)).pop();
        return [...ids].map(usuarioPorId).filter((x) => x && x.estado === 'activo')
            .map((c) => ({ c, ultimo: ultimo(c.id) }))
            .sort((a, b) => (b.ultimo ? Date.parse(b.ultimo.fecha) : 0) - (a.ultimo ? Date.parse(a.ultimo.fecha) : 0) || a.c.nombre.localeCompare(b.c.nombre, 'es'));
    }

    function renderMensajes() {
        const u = usuarioActual();
        const contactos = contactosDe(u);
        if (!contactoSeleccionado || !contactos.some((x) => x.c.id === contactoSeleccionado)) {
            contactoSeleccionado = contactos.length ? contactos[0].c.id : null;
        }
        $('#lista-contactos').replaceChildren(...contactos.map(({ c, ultimo }) =>
            h('li', {}, h('button', {
                type: 'button', class: 'contact',
                'aria-current': c.id === contactoSeleccionado ? 'true' : null,
                onclick: () => { contactoSeleccionado = c.id; renderMensajes(); $('#mensaje-texto').focus(); }
            },
            h('span', { class: 'contact__name' }, c.nombre),
            h('span', { class: 'contact__preview' }, `${ROLES[c.rol]} · ${ultimo ? (ultimo.de === u.id ? 'Tú: ' : '') + ultimo.texto : 'Sin mensajes'}`)))
        ));
        renderConversacion();
    }

    function nodoMensaje(m, u) {
        const propio = m.de === u.id;
        const autor = propio ? 'Tú' : usuarioPorId(m.de).nombre;
        const fecha = new Date(m.fecha);
        return h('li', { class: 'msg' + (propio ? ' msg--propio' : '') },
            h('span', { class: 'msg__meta' }, `${autor} · `,
                h('time', { datetime: m.fecha }, `${fmtFechaObj.format(fecha)}, ${fmtHoraObj.format(fecha)}`)),
            h('p', {}, m.texto));
    }

    function renderConversacion() {
        const u = usuarioActual();
        const lista = $('#lista-mensajes');
        const log = $('#registro-mensajes');
        const form = $('#form-mensaje');
        const c = usuarioPorId(contactoSeleccionado);
        // Evita que el lector de pantalla lea todo el historial al cambiar de chat
        log.setAttribute('aria-live', 'off');
        if (!c) {
            $('#titulo-conversacion').textContent = 'No tienes conversaciones todavía';
            lista.replaceChildren();
            form.hidden = true;
            return;
        }
        $('#titulo-conversacion').textContent = 'Conversación con ' + c.nombre;
        $('#mensaje-label').textContent = 'Mensaje para ' + c.nombre;
        const msgs = db.mensajes.filter((m) => (m.de === u.id && m.para === c.id) || (m.de === c.id && m.para === u.id));
        mensajesMostrados.clear();
        msgs.forEach((m) => mensajesMostrados.add(m.id));
        lista.replaceChildren(...(msgs.length ? msgs.map((m) => nodoMensaje(m, u)) : [h('li', { class: 'empty' }, 'Aún no hay mensajes. Escribe el primero.')]));
        form.hidden = false;
        limpiarErrores(form);
        log.scrollTop = log.scrollHeight;
        requestAnimationFrame(() => log.setAttribute('aria-live', 'polite'));
    }

    $('#form-mensaje').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const u = usuarioActual();
        const texto = $('#mensaje-texto').value.trim();
        if (!mostrarErrores(form, texto ? [] : [{ id: 'mensaje-texto', msg: 'Escribe un mensaje antes de enviarlo.' }])) return;
        recargar();
        const m = { id: uid('m'), de: u.id, para: contactoSeleccionado, texto, fecha: new Date().toISOString() };
        db.mensajes.push(m);
        guardar();
        const lista = $('#lista-mensajes');
        const vacio = $('.empty', lista);
        if (vacio) vacio.remove();
        lista.append(nodoMensaje(m, u));   // role="log" anuncia el mensaje nuevo
        mensajesMostrados.add(m.id);
        $('#registro-mensajes').scrollTop = $('#registro-mensajes').scrollHeight;
        $('#mensaje-texto').value = '';
        $('#mensaje-texto').focus();
        // Actualiza la vista previa del contacto sin mover el foco
        const contacto = $('#lista-contactos .contact[aria-current="true"] .contact__preview');
        if (contacto) contacto.textContent = `${ROLES[usuarioPorId(contactoSeleccionado).rol]} · Tú: ${texto}`;
    });
    $('#mensaje-texto').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#form-mensaje').requestSubmit(); }
    });

    /* ---------------------------------------------------------
       HISTORIAL DE TUTORÍAS
       --------------------------------------------------------- */
    function stat(label, valor) {
        return h('div', { class: 'stat' }, h('p', { class: 'stat__label' }, label), h('p', { class: 'stat__value' }, String(valor)));
    }

    function renderHistorial() {
        const u = usuarioActual();
        const mias = db.tutorias.filter((t) => u.rol === 'admin' || t.estudianteId === u.id || t.tutorId === u.id);
        const realizadas = mias.filter((t) => t.estado === 'realizada');
        const horas = realizadas.reduce((acc, t) => acc + Number(t.duracion || 60), 0) / 60;
        $('#historial-resumen').replaceChildren(
            stat('Tutorías realizadas', realizadas.length),
            stat('Tutorías agendadas', mias.filter((t) => t.estado === 'agendada').length),
            stat('Tutorías canceladas', mias.filter((t) => t.estado === 'cancelada').length),
            stat('Horas de tutoría realizadas', horas.toLocaleString('es-CO', { maximumFractionDigits: 1 }))
        );
        $('#col-participante').textContent = u.rol === 'estudiante' ? 'Tutor' : u.rol === 'tutor' ? 'Estudiante' : 'Estudiante y tutor';

        const filtro = $('#filtro-estado').value;
        const filas = mias.filter((t) => !filtro || t.estado === filtro)
            .sort((a, b) => aFecha(b.fecha, b.hora) - aFecha(a.fecha, a.hora));
        $('#tabla-historial').replaceChildren(...filas.map((t) => {
            const tutor = usuarioPorId(t.tutorId), est = usuarioPorId(t.estudianteId);
            const participante = u.rol === 'estudiante' ? tutor?.nombre : u.rol === 'tutor' ? est?.nombre : `${est?.nombre ?? '—'} con ${tutor?.nombre ?? '—'}`;
            const desc = `${t.materia} del ${fmtFechaHora(t.fecha, t.hora)}`;
            const acciones = [];
            if (t.estado === 'agendada' && yaPaso(t.fecha, t.hora) && (u.rol === 'tutor' || u.rol === 'admin')) {
                acciones.push(h('button', { type: 'button', class: 'btn btn--secondary btn--small', onclick: () => marcarRealizada(t) }, 'Marcar realizada', srOnly(': ' + desc)));
            }
            if (t.estado === 'agendada' && !yaPaso(t.fecha, t.hora)) {
                acciones.push(h('button', { type: 'button', class: 'btn btn--danger btn--small', onclick: () => cancelarTutoria(t, () => { renderHistorial(); enfocar('#titulo-historial'); }) }, 'Cancelar', srOnly(' tutoría de ' + desc)));
            }
            return h('tr', {},
                h('td', {}, fmtFechaHora(t.fecha, t.hora)),
                h('th', { scope: 'row' }, t.materia),
                h('td', {}, participante || '—'),
                h('td', {}, t.modalidad),
                h('td', {}, badge(...BADGE_TUTORIA[t.estado])),
                h('td', { class: 'acciones' }, acciones.length ? acciones : [h('span', { 'aria-hidden': 'true' }, '—'), srOnly('Sin acciones')])
            );
        }));
        $('#historial-vacio').hidden = filas.length > 0;
        $('#tabla-historial').closest('.table-wrap').hidden = filas.length === 0;
    }
    $('#filtro-estado').addEventListener('change', renderHistorial);

    function marcarRealizada(t) {
        recargar();
        t = buscarPorId('tutorias', t.id) || t;
        t.estado = 'realizada';
        guardar();
        renderHistorial();
        setStatus(`La tutoría de ${t.materia} del ${fmtFechaHora(t.fecha, t.hora)} quedó registrada como realizada.`, 'exito');
        enfocar('#titulo-historial');
    }

    /* ---------------------------------------------------------
       PANEL ADMINISTRATIVO
       --------------------------------------------------------- */
    function renderAdmin() {
        const u = usuarioActual();
        $('#admin-stats').replaceChildren(
            stat('Usuarios registrados', db.usuarios.length),
            stat('Estudiantes', db.usuarios.filter((x) => x.rol === 'estudiante').length),
            stat('Tutores', db.usuarios.filter((x) => x.rol === 'tutor').length),
            stat('Tutorías agendadas', db.tutorias.filter((t) => t.estado === 'agendada').length),
            stat('Tutorías realizadas', db.tutorias.filter((t) => t.estado === 'realizada').length),
            stat('Cuentas suspendidas', db.usuarios.filter((x) => x.estado !== 'activo').length)
        );
        const q = $('#buscar-usuario').value.trim().toLowerCase();
        const rol = $('#filtro-rol').value;
        const filas = db.usuarios
            .filter((x) => (!rol || x.rol === rol) && (!q || x.nombre.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
        $('#conteo-usuarios').textContent = `Mostrando ${filas.length} de ${db.usuarios.length} usuarios.`;
        $('#tabla-usuarios').replaceChildren(...filas.map((x) => {
            const activo = x.estado === 'activo';
            let accion;
            if (x.id === u.id) accion = h('span', { class: 'muted' }, 'Tu cuenta');
            else accion = h('button', {
                type: 'button',
                class: 'btn btn--small ' + (activo ? 'btn--danger' : 'btn--secondary'),
                onclick: () => cambiarEstadoUsuario(x)
            }, activo ? 'Suspender' : 'Reactivar', srOnly(' a ' + x.nombre));
            return h('tr', {},
                h('th', { scope: 'row' }, x.nombre),
                h('td', {}, x.email),
                h('td', {}, ROLES[x.rol]),
                h('td', {}, activo ? badge('exito', '✓', 'Activo') : badge('peligro', '✕', 'Suspendido')),
                h('td', { class: 'acciones' }, accion)
            );
        }));
    }
    $('#buscar-usuario').addEventListener('input', renderAdmin);
    $('#filtro-rol').addEventListener('change', renderAdmin);

    async function cambiarEstadoUsuario(x) {
        const suspender = x.estado === 'activo';
        if (suspender) {
            const ok = await confirmar({
                titulo: `¿Suspender a ${x.nombre}?`,
                contenido: h('p', {}, 'La persona no podrá iniciar sesión ni aparecerá en la agenda hasta que reactives la cuenta.'),
                textoConfirmar: 'Sí, suspender', peligro: true
            });
            if (!ok) return;
        }
        recargar();
        x = buscarPorId('usuarios', x.id) || x;
        x.estado = suspender ? 'suspendido' : 'activo';
        guardar();
        renderAdmin();
        setStatus(`La cuenta de ${x.nombre} ahora está ${suspender ? 'suspendida' : 'activa'}.`, 'exito');
        enfocar('#titulo-usuarios');
    }

    /* ---------------------------------------------------------
       BUSCAR USUARIOS
       --------------------------------------------------------- */
    let perfilAbierto = null;
    const normalizar = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    function usuariosVisibles(u) {
        return db.usuarios.filter((x) => x.id !== u.id && (u.rol === 'admin' || x.estado === 'activo'));
    }
    function materiasDe(x) {
        const propias = (x.perfil.materias || '').split(',').map((m) => m.trim()).filter(Boolean);
        const publicadas = db.horarios.filter((s) => s.tutorId === x.id).map((s) => s.materia);
        return [...new Set([...propias, ...publicadas])];
    }

    function renderBuscar() {
        const u = usuarioActual();
        const q = normalizar($('#busqueda-texto').value.trim());
        const rol = $('#busqueda-rol').value;
        const todos = usuariosVisibles(u);
        const lista = todos
            .filter((x) => !rol || x.rol === rol)
            .filter((x) => !q || [x.nombre, ...materiasDe(x), u.rol === 'admin' ? x.email : ''].some((v) => normalizar(v).includes(q)))
            .sort((a, b) => (a.rol === 'tutor' ? 0 : 1) - (b.rol === 'tutor' ? 0 : 1) || a.nombre.localeCompare(b.nombre, 'es'));
        $('#conteo-busqueda').textContent = lista.length === 1 ? '1 usuario encontrado.' : `${lista.length} usuarios encontrados.`;
        $('#resultados-busqueda').replaceChildren(...lista.map((x) => {
            const materias = materiasDe(x);
            return h('li', { class: 'card' + (x.id === perfilAbierto ? ' card--activa' : '') },
                h('h3', {}, x.nombre),
                h('p', { class: 'card__rol' }, badge(x.rol === 'tutor' ? 'exito' : x.rol === 'admin' ? 'aviso' : 'info', x.rol === 'tutor' ? '★' : '●', ROLES[x.rol]),
                    x.estado !== 'activo' ? [' ', badge('peligro', '✕', 'Suspendido')] : null),
                h('p', {}, materias.length ? (x.rol === 'tutor' ? 'Enseña: ' : 'Interesado en: ') + materias.join(', ') : 'Sin materias registradas'),
                h('button', {
                    type: 'button', class: 'btn btn--secondary btn--small',
                    'aria-controls': 'perfil-detalle',
                    'aria-expanded': x.id === perfilAbierto ? 'true' : 'false',
                    onclick: () => abrirPerfil(x.id)
                }, 'Ver perfil', srOnly(' de ' + x.nombre))
            );
        }));
        $('#busqueda-vacio').hidden = lista.length > 0;
        if (perfilAbierto && !todos.some((x) => x.id === perfilAbierto)) perfilAbierto = null;
        renderDetallePerfil();
    }

    function abrirPerfil(id) {
        perfilAbierto = id;
        renderBuscar();
        enfocar('#titulo-detalle');
    }

    function renderDetallePerfil() {
        const panel = $('#perfil-detalle');
        $('.buscar-grid').classList.toggle('buscar-grid--detalle', !!perfilAbierto);
        if (!perfilAbierto) { panel.hidden = true; return; }
        const u = usuarioActual();
        const x = usuarioPorId(perfilAbierto);
        panel.hidden = false;
        $('#titulo-detalle').textContent = x.nombre;
        const realizadas = db.tutorias.filter((t) => t.estado === 'realizada' && (t.tutorId === x.id || t.estudianteId === x.id)).length;
        const compartenTutoria = db.tutorias.some((t) => (t.tutorId === u.id && t.estudianteId === x.id) || (t.estudianteId === u.id && t.tutorId === x.id));
        // Las necesidades de accesibilidad solo las ven sus tutores y la administración
        const verNecesidades = u.rol === 'admin' || (u.rol === 'tutor' && x.rol === 'estudiante' && compartenTutoria);
        const necesidades = [...(x.perfil.acc || []), x.perfil.accOtro].filter(Boolean);
        const datos = [
            ['Rol', ROLES[x.rol]],
            ['Nivel educativo', x.perfil.nivel || 'No indicado'],
            [x.rol === 'tutor' ? 'Materias que enseña' : 'Materias de interés', materiasDe(x).join(', ') || 'No indicadas'],
            ['Tutorías realizadas', String(realizadas)]
        ];
        if (u.rol === 'admin') datos.push(['Correo', x.email], ['Estado', x.estado === 'activo' ? 'Activo' : 'Suspendido']);
        if (verNecesidades) datos.push(['Necesidades de accesibilidad', necesidades.join(', ') || 'Ninguna indicada']);

        const contenido = [
            h('dl', { class: 'datos' }, datos.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
            h('h3', {}, 'Sobre ' + (x.rol === 'tutor' ? 'el tutor' : 'la persona')),
            h('p', { class: x.perfil.bio ? '' : 'muted' }, x.perfil.bio || 'Aún no ha escrito una descripción.')
        ];
        if (x.rol === 'tutor') {
            const horarios = horariosDisponibles().filter((s) => s.tutorId === x.id);
            contenido.push(h('h3', {}, 'Horarios disponibles'));
            if (!horarios.length) contenido.push(h('p', { class: 'muted' }, 'No tiene horarios disponibles por ahora.'));
            else contenido.push(h('ul', { class: 'list' }, horarios.map((s) => h('li', {},
                h('div', {}, h('strong', {}, s.materia), h('br'),
                    h('span', { class: 'muted' }, `${fmtFechaHora(s.fecha, s.hora)} · ${fmtDuracion(s.duracion)} · ${s.modalidad}`)),
                u.rol === 'estudiante'
                    ? h('button', { type: 'button', class: 'btn btn--primary btn--small', onclick: () => agendar(s, () => { renderBuscar(); enfocar('#titulo-detalle'); }) },
                        'Agendar', srOnly(` tutoría de ${s.materia} con ${x.nombre}, ${fmtFechaHora(s.fecha, s.hora)}`))
                    : null
            ))));
        }
        const acciones = h('div', { class: 'form-actions form-actions--start' });
        if (x.estado === 'activo') {
            acciones.append(h('button', { type: 'button', class: 'btn btn--primary', onclick: () => { contactoSeleccionado = x.id; ir('mensajes'); } },
                'Enviar mensaje', srOnly(' a ' + x.nombre)));
        }
        acciones.append(h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { const id = perfilAbierto; perfilAbierto = null; renderBuscar(); enfocarBotonPerfil(id); } }, 'Cerrar perfil'));
        contenido.push(acciones);
        $('#detalle-contenido').replaceChildren(...contenido);
    }

    function enfocarBotonPerfil(id) {
        const x = usuarioPorId(id);
        const boton = $$('#resultados-busqueda button').find((b) => b.textContent.includes(x ? x.nombre : '\u0000'));
        if (boton) boton.focus(); else enfocar('#titulo-busqueda');
    }

    $('#form-busqueda').addEventListener('submit', (e) => { e.preventDefault(); renderBuscar(); });
    $('#busqueda-texto').addEventListener('input', renderBuscar);
    $('#busqueda-rol').addEventListener('change', renderBuscar);

    /* ---------------------------------------------------------
       Sincronización entre pestañas
       Si otra pestaña cambia los datos, se avisa (sin mover el foco)
       y en la mensajería se agregan los mensajes nuevos al registro.
       --------------------------------------------------------- */
    window.addEventListener('storage', (e) => {
        if (e.key !== K_DATOS) return;
        recargar();
        const u = usuarioActual();
        if (!u || !rutaActual || rutaActual === 'inicio' || rutaActual === 'acceso') return;
        if (rutaActual === 'mensajes' && contactoSeleccionado) {
            const nuevos = db.mensajes.filter((m) => !mensajesMostrados.has(m.id) &&
                ((m.de === contactoSeleccionado && m.para === u.id) || (m.de === u.id && m.para === contactoSeleccionado)));
            if (nuevos.length) {
                const lista = $('#lista-mensajes');
                const vacio = $('.empty', lista);
                if (vacio) vacio.remove();
                nuevos.forEach((m) => { lista.append(nodoMensaje(m, u)); mensajesMostrados.add(m.id); });
                $('#registro-mensajes').scrollTop = $('#registro-mensajes').scrollHeight;
            }
            const otros = db.mensajes.filter((m) => m.para === u.id && m.de !== contactoSeleccionado && !mensajesMostrados.has(m.id) && Date.now() - Date.parse(m.fecha) < 10000);
            if (otros.length) avisoCambios(`Tienes un mensaje nuevo de ${usuarioPorId(otros[otros.length - 1].de).nombre}.`);
            return;
        }
        avisoCambios('Hay información nueva de otros usuarios.');
    });

    function avisoCambios(texto) {
        estado.className = 'status status--info';
        estado.replaceChildren(
            h('p', {}, decorativo('ℹ '), texto),
            h('div', { class: 'status__acciones' },
                h('button', { type: 'button', class: 'btn btn--primary btn--small', onclick: () => { clearStatus(); RUTAS[rutaActual].render(); enfocar('#titulo-pagina'); } }, 'Actualizar vista'),
                h('button', { type: 'button', class: 'btn btn--ghost btn--small', onclick: clearStatus }, 'Cerrar mensaje'))
        );
    }

    /* ---------------------------------------------------------
       Arranque
       --------------------------------------------------------- */
    aplicarAjustes();
    actualizarInterfaz();
    const inicial = rutaDelHash();
    if (inicial === 'ayuda') { mostrarVista('inicio', { foco: false }); abrirAyuda(); }
    else mostrarVista(RUTAS[inicial] ? inicial : 'inicio', { foco: false });
})();
