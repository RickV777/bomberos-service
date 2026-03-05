const express = require('express');
const Staff = require('../models/Staff');
const ItemInventario = require('../models/ItemInventario');
const { PartidaIngreso, PartidaGasto } = require('../models/Presupuesto');
const Evento = require('../models/Evento');
const Reporte = require('../models/Reporte');
const Servicio = require('../models/Servicio');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/dashboard
router.get('/', auth, async (req, res) => {
  try {
    const [
      staffCount,
      items,
      ingresos,
      gastos,
      eventosCount,
      reportesPendientes,
      serviciosCount
    ] = await Promise.all([
      Staff.countDocuments({ activo: true }),
      ItemInventario.find(),
      PartidaIngreso.find(),
      PartidaGasto.find(),
      Evento.countDocuments(),
      Reporte.countDocuments({ estado: { $in: ['PENDIENTE', 'EN_PROCESO'] } }),
      Servicio.countDocuments({ activo: true })
    ]);

    const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);
    const valorTotal = items.reduce((sum, item) => sum + (item.valorEstimado || 0) * item.cantidad, 0);

    const itemsPorEstado = {};
    items.forEach(i => {
      itemsPorEstado[i.estado] = (itemsPorEstado[i.estado] || 0) + i.cantidad;
    });

    const totalIngCodificado = ingresos.reduce((s, i) => s + i.codificado, 0);
    const totalIngRecaudado = ingresos.reduce((s, i) => s + i.recaudado, 0);
    const totalGasCodificado = gastos.reduce((s, g) => s + g.codificado, 0);
    const totalGasDevengado = gastos.reduce((s, g) => s + g.devengado, 0);
    const totalGasPagado = gastos.reduce((s, g) => s + g.pagado, 0);

    res.json({
      personalActivo: staffCount,
      inventario: {
        totalItems,
        valorTotal,
        itemsPorEstado,
        itemsDonados: items.filter(i => i.donado).length
      },
      presupuesto: {
        ingresos: {
          totalCodificado: totalIngCodificado,
          totalRecaudado: totalIngRecaudado,
          porcentajeEjecucion: totalIngCodificado > 0 ? (totalIngRecaudado / totalIngCodificado) * 100 : 0
        },
        gastos: {
          totalCodificado: totalGasCodificado,
          totalDevengado: totalGasDevengado,
          totalPagado: totalGasPagado,
          porcentajeEjecucion: totalGasCodificado > 0 ? (totalGasDevengado / totalGasCodificado) * 100 : 0
        }
      },
      totalEventos: eventosCount,
      reportesPendientes,
      serviciosActivos: serviciosCount
    });
  } catch (error) {
    console.error('Error en dashboard:', error);
    res.status(500).json({ error: 'Error al obtener datos del dashboard' });
  }
});

module.exports = router;
