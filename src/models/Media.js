const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  url: { type: String, required: true },
  creditos: { type: String, default: '' },
  seccion: {
    type: String,
    required: true,
    enum: ['HERO', 'GALERIA', 'SERVICIOS', 'PERSONAL', 'EVENTOS', 'BANDA_PASO']
  },
  orden: { type: Number, default: 0 },
  activo: { type: Boolean, default: true },
  fechaSubida: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Media', mediaSchema);
