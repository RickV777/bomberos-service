const express = require('express');
const ItemInventario = require('../models/ItemInventario');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/inventario
router.get('/', async (req, res) => {
  try {
    const { search, categoria, estado } = req.query;
    let filter = {};
    
    if (categoria && categoria !== 'all') filter.categoria = categoria;
    if (estado && estado !== 'all') filter.estado = estado;
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { ubicacion: { $regex: search, $options: 'i' } },
        { notas: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await ItemInventario.find(filter).sort({ nombre: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener inventario' });
  }
});

// GET /api/inventario/estadisticas
router.get('/estadisticas', async (req, res) => {
  try {
    const items = await ItemInventario.find();
    
    const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);
    const valorTotal = items.reduce((sum, item) => sum + (item.valorEstimado || 0) * item.cantidad, 0);
    const itemsDonados = items.filter(item => item.donado).length;

    const itemsPorCategoria = {};
    const itemsPorEstado = {};

    items.forEach(item => {
      itemsPorCategoria[item.categoria] = (itemsPorCategoria[item.categoria] || 0) + item.cantidad;
      itemsPorEstado[item.estado] = (itemsPorEstado[item.estado] || 0) + item.cantidad;
    });

    res.json({ totalItems, valorTotal, itemsPorCategoria, itemsPorEstado, itemsDonados });
  } catch (error) {
    res.status(500).json({ error: 'Error al calcular estadísticas' });
  }
});

// GET /api/inventario/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await ItemInventario.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item no encontrado' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener item' });
  }
});

// POST /api/inventario
router.post('/', auth, authorize('SUPERADMIN', 'BODEGA'), async (req, res) => {
  try {
    const item = new ItemInventario(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear item', details: error.message });
  }
});

// PUT /api/inventario/:id
router.put('/:id', auth, authorize('SUPERADMIN', 'BODEGA'), async (req, res) => {
  try {
    const item = await ItemInventario.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ error: 'Item no encontrado' });
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar item', details: error.message });
  }
});

// DELETE /api/inventario/:id
router.delete('/:id', auth, authorize('SUPERADMIN', 'BODEGA'), async (req, res) => {
  try {
    const item = await ItemInventario.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item no encontrado' });
    res.json({ message: 'Item eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar item' });
  }
});

module.exports = router;
