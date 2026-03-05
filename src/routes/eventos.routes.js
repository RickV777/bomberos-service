const express = require('express');
const Evento = require('../models/Evento');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/eventos
router.get('/', async (req, res) => {
  try {
    const { search, categoria, estado } = req.query;
    let filter = {};
    
    if (categoria && categoria !== 'all') filter.categoria = categoria;
    if (estado === 'publicado') filter.publicado = true;
    if (estado === 'borrador') filter.publicado = false;
    if (search) {
      filter.$or = [
        { titulo: { $regex: search, $options: 'i' } },
        { resumen: { $regex: search, $options: 'i' } },
        { autor: { $regex: search, $options: 'i' } }
      ];
    }

    const eventos = await Evento.find(filter).sort({ fecha: -1 });
    res.json(eventos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener eventos' });
  }
});

// GET /api/eventos/estadisticas
router.get('/estadisticas', async (req, res) => {
  try {
    const eventos = await Evento.find();
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    const eventosPublicados = eventos.filter(e => e.publicado).length;
    const eventosEsteMes = eventos.filter(e => new Date(e.fecha) >= inicioMes).length;

    res.json({
      totalEventos: eventos.length,
      eventosPublicados,
      eventosEsteMes,
      promedioAsistencia: 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al calcular estadísticas' });
  }
});

// GET /api/eventos/:id
router.get('/:id', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json(evento);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener evento' });
  }
});

// POST /api/eventos
router.post('/', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'INSPECTOR'), async (req, res) => {
  try {
    const evento = new Evento(req.body);
    await evento.save();
    res.status(201).json(evento);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear evento', details: error.message });
  }
});

// PUT /api/eventos/:id
router.put('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'INSPECTOR'), async (req, res) => {
  try {
    const evento = await Evento.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json(evento);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar evento', details: error.message });
  }
});

// DELETE /api/eventos/:id
router.delete('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO'), async (req, res) => {
  try {
    const evento = await Evento.findByIdAndDelete(req.params.id);
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
    res.json({ message: 'Evento eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar evento' });
  }
});

module.exports = router;
