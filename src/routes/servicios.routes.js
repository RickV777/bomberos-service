const express = require('express');
const Servicio = require('../models/Servicio');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/servicios
router.get('/', async (req, res) => {
  try {
    const { tipo, activo } = req.query;
    let filter = {};
    if (tipo) filter.tipo = tipo;
    if (activo !== undefined) filter.activo = activo === 'true';

    const servicios = await Servicio.find(filter).sort({ orden: 1 });
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener servicios' });
  }
});

// GET /api/servicios/:id
router.get('/:id', async (req, res) => {
  try {
    const servicio = await Servicio.findById(req.params.id);
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json(servicio);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener servicio' });
  }
});

// POST /api/servicios
router.post('/', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'INSPECTOR'), async (req, res) => {
  try {
    const servicio = new Servicio(req.body);
    await servicio.save();
    res.status(201).json(servicio);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear servicio', details: error.message });
  }
});

// PUT /api/servicios/:id
router.put('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'INSPECTOR'), async (req, res) => {
  try {
    const servicio = await Servicio.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json(servicio);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar servicio', details: error.message });
  }
});

// DELETE /api/servicios/:id
router.delete('/:id', auth, authorize('SUPERADMIN'), async (req, res) => {
  try {
    const servicio = await Servicio.findByIdAndDelete(req.params.id);
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json({ message: 'Servicio eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar servicio' });
  }
});

module.exports = router;
