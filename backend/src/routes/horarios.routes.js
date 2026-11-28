const router = require('express').Router();
const horarios = require('../controllers/horarios.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');
const { validar, validarId } = require('../middlewares/validar');
const esquemas = require('../validaciones/esquemas');

// El orden importa: primero autenticar (verificarToken), después autorizar (permitirRoles)
// CRUD de la entidad principal (Horario de tutoría): A1 listar, A2 detalle, A3 crear, A4 modificar, A5 eliminar
router.get('/disponibles', verificarToken, horarios.disponibles);
router.get('/mios', verificarToken, permitirRoles('tutor'), horarios.mios);
router.post('/', verificarToken, permitirRoles('tutor'), validar(esquemas.horario), horarios.crear);
router.get('/:id', verificarToken, validarId('id'), horarios.detalle);
router.put('/:id', verificarToken, permitirRoles('tutor'), validarId('id'), validar(esquemas.horario), horarios.actualizar);
router.delete('/:id', verificarToken, permitirRoles('tutor'), validarId('id'), horarios.eliminar);

module.exports = router;
