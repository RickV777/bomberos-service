const express = require('express');
const Reporte = require('../models/Reporte');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/reportes
router.get('/', async (req, res) => {
  try {
    const { search, estado, categoria } = req.query;
    let filter = {};
    
    if (estado) filter.estado = estado;
    if (categoria) filter.categoria = categoria;
    if (search) {
      filter.$or = [
        { titulo: { $regex: search, $options: 'i' } },
        { descripcion: { $regex: search, $options: 'i' } },
        { 'autor.nombre': { $regex: search, $options: 'i' } }
      ];
    }

    const reportes = await Reporte.find(filter).sort({ createdAt: -1 });
    res.json(reportes);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reportes' });
  }
});

// GET /api/reportes/estadisticas
router.get('/estadisticas', async (req, res) => {
  try {
    const reportes = await Reporte.find();
    
    const total = reportes.length;
    const pendientes = reportes.filter(r => r.estado === 'PENDIENTE').length;
    const enProceso = reportes.filter(r => r.estado === 'EN_PROCESO').length;
    const corregidos = reportes.filter(r => r.estado === 'CORREGIDO').length;
    const cerrados = reportes.filter(r => r.estado === 'CERRADO').length;

    const porCategoria = {};
    const porPrioridad = {};

    reportes.forEach(r => {
      porCategoria[r.categoria] = (porCategoria[r.categoria] || 0) + 1;
      porPrioridad[r.prioridad] = (porPrioridad[r.prioridad] || 0) + 1;
    });

    res.json({ total, pendientes, enProceso, corregidos, cerrados, porCategoria, porPrioridad });
  } catch (error) {
    res.status(500).json({ error: 'Error al calcular estadísticas' });
  }
});

// GET /api/reportes/:id
router.get('/:id', async (req, res) => {
  try {
    const reporte = await Reporte.findById(req.params.id);
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    res.json(reporte);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte' });
  }
});

// POST /api/reportes (público - cualquiera puede reportar)
router.post('/', async (req, res) => {
  try {
    const reporte = new Reporte(req.body);
    await reporte.save();
    res.status(201).json(reporte);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear reporte', details: error.message });
  }
});

// PUT /api/reportes/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const reporte = await Reporte.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    res.json(reporte);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar reporte', details: error.message });
  }
});

// DELETE /api/reportes/:id
router.delete('/:id', auth, authorize('SUPERADMIN'), async (req, res) => {
  try {
    const reporte = await Reporte.findByIdAndDelete(req.params.id);
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    res.json({ message: 'Reporte eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar reporte' });
  }
});

module.exports = router;
