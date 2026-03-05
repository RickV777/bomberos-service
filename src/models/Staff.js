const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  nombres: { type: String, required: true },
  cedula: { type: String, default: '' },
  cargo: { type: String, required: true },
  area: { type: String, default: '' },
  fotoUrl: { type: String, default: '' },
  orden: { type: Number, default: 0 },
  activo: { type: Boolean, default: true },
  telefono: { type: String, default: '' },
  email: { type: String, default: '' },
  fechaIngreso: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
