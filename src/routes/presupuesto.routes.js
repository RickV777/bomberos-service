const express = require('express');
const { PartidaIngreso, PartidaGasto } = require('../models/Presupuesto');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// ============ INGRESOS ============

// GET /api/presupuesto/ingresos
router.get('/ingresos', async (req, res) => {
  try {
    const ingresos = await PartidaIngreso.find().sort({ partida: 1 });
    res.json(ingresos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener ingresos' });
  }
});

// POST /api/presupuesto/ingresos
router.post('/ingresos', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const ingreso = new PartidaIngreso(req.body);
    await ingreso.save();
    res.status(201).json(ingreso);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear partida de ingreso', details: error.message });
  }
});

// PUT /api/presupuesto/ingresos/:id
router.put('/ingresos/:id', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const ingreso = await PartidaIngreso.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!ingreso) return res.status(404).json({ error: 'Partida no encontrada' });
    res.json(ingreso);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar partida', details: error.message });
  }
});

// DELETE /api/presupuesto/ingresos/:id
router.delete('/ingresos/:id', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const ingreso = await PartidaIngreso.findByIdAndDelete(req.params.id);
    if (!ingreso) return res.status(404).json({ error: 'Partida no encontrada' });
    res.json({ message: 'Partida eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar partida' });
  }
});

// ============ GASTOS ============

// GET /api/presupuesto/gastos
router.get('/gastos', async (req, res) => {
  try {
    const gastos = await PartidaGasto.find().sort({ partida: 1 });
    res.json(gastos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener gastos' });
  }
});

// POST /api/presupuesto/gastos
router.post('/gastos', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const gasto = new PartidaGasto(req.body);
    await gasto.save();
    res.status(201).json(gasto);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear partida de gasto', details: error.message });
  }
});

// PUT /api/presupuesto/gastos/:id
router.put('/gastos/:id', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const gasto = await PartidaGasto.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!gasto) return res.status(404).json({ error: 'Partida no encontrada' });
    res.json(gasto);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar partida', details: error.message });
  }
});

// DELETE /api/presupuesto/gastos/:id
router.delete('/gastos/:id', auth, authorize('SUPERADMIN', 'TESORERIA'), async (req, res) => {
  try {
    const gasto = await PartidaGasto.findByIdAndDelete(req.params.id);
    if (!gasto) return res.status(404).json({ error: 'Partida no encontrada' });
    res.json({ message: 'Partida eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar partida' });
  }
});

// GET /api/presupuesto/resumen
router.get('/resumen', async (req, res) => {
  try {
    const ingresos = await PartidaIngreso.find();
    const gastos = await PartidaGasto.find();

    const totalIngCodificado = ingresos.reduce((s, i) => s + i.codificado, 0);
    const totalIngRecaudado = ingresos.reduce((s, i) => s + i.recaudado, 0);
    const totalGasCodificado = gastos.reduce((s, g) => s + g.codificado, 0);
    const totalGasDevengado = gastos.reduce((s, g) => s + g.devengado, 0);
    const totalGasPagado = gastos.reduce((s, g) => s + g.pagado, 0);

    res.json({
      ingresos: {
        totalCodificado: totalIngCodificado,
        totalRecaudado: totalIngRecaudado,
        porcentajeEjecucion: totalIngCodificado > 0 ? (totalIngRecaudado / totalIngCodificado) * 100 : 0,
        saldoRecaudar: totalIngCodificado - totalIngRecaudado
      },
      gastos: {
        totalCodificado: totalGasCodificado,
        totalDevengado: totalGasDevengado,
        totalPagado: totalGasPagado,
        porcentajeEjecucion: totalGasCodificado > 0 ? (totalGasDevengado / totalGasCodificado) * 100 : 0,
        saldoDevengar: totalGasCodificado - totalGasDevengado
      },
      saldoDisponible: totalIngRecaudado - totalGasPagado,
      superavitDeficit: {
        proyectado: totalIngCodificado - totalGasCodificado,
        real: totalIngRecaudado - totalGasPagado
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al calcular resumen' });
  }
});

module.exports = router;
