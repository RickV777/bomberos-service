const mongoose = require('mongoose');

const servicioSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },
  tipo: {
    type: String,
    required: true,
    enum: ['RESCATE', 'INCENDIO', 'MATERIALES_PELIGROSOS', 'FLUVIAL', 'PREVENCION', 'CAPACITACION']
  },
  icono: { type: String, default: 'AlertCircle' },
  activo: { type: Boolean, default: true },
  orden: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Servicio', servicioSchema);
