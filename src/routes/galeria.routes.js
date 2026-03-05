const express = require('express');
const Media = require('../models/Media');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/galeria
router.get('/', async (req, res) => {
  try {
    const { search, seccion, activo } = req.query;
    let filter = {};

    if (seccion) filter.seccion = seccion;
    if (activo !== undefined) filter.activo = activo === 'true';
    if (search) {
      filter.$or = [
        { titulo: { $regex: search, $options: 'i' } },
        { creditos: { $regex: search, $options: 'i' } }
      ];
    }

    const media = await Media.find(filter).sort({ orden: 1 });
    res.json(media);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener galería' });
  }
});

// GET /api/galeria/:id
router.get('/:id', async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) return res.status(404).json({ error: 'Media no encontrada' });
    res.json(media);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener media' });
  }
});

// POST /api/galeria
router.post('/', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO'), async (req, res) => {
  try {
    const media = new Media({
      ...req.body,
      fechaSubida: req.body.fechaSubida || new Date().toISOString().split('T')[0]
    });
    await media.save();
    res.status(201).json(media);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear media', details: error.message });
  }
});

// PUT /api/galeria/:id
router.put('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO'), async (req, res) => {
  try {
    const media = await Media.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!media) return res.status(404).json({ error: 'Media no encontrada' });
    res.json(media);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar media', details: error.message });
  }
});

// DELETE /api/galeria/:id
router.delete('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO'), async (req, res) => {
  try {
    const media = await Media.findByIdAndDelete(req.params.id);
    if (!media) return res.status(404).json({ error: 'Media no encontrada' });
    res.json({ message: 'Media eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar media' });
  }
});

module.exports = router;
