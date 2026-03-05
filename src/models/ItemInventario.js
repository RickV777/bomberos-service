const mongoose = require('mongoose');

const itemInventarioSchema = new mongoose.Schema({
  categoria: {
    type: String,
    required: true,
    enum: ['VEHICULO', 'EQUIPO_RESCATE', 'EPP', 'HERRAMIENTA', 'ELECTRONICO', 'MOBILIARIO', 'OTROS']
  },
  nombre: { type: String, required: true },
  cantidad: { type: Number, required: true, default: 1 },
  estado: {
    type: String,
    required: true,
    enum: ['BUENO', 'REGULAR', 'MALO', 'MANTENIMIENTO', 'OPERATIVO', 'FUERA_SERVICIO']
  },
  donado: { type: Boolean, default: false },
  ubicacion: { type: String, default: '' },
  notas: { type: String, default: '' },
  fechaIngreso: { type: String, required: true },
  valorEstimado: { type: Number, default: 0 },
  proveedor: { type: String, default: '' },
  numeroSerie: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('ItemInventario', itemInventarioSchema);
