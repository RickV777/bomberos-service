const mongoose = require('mongoose');

const reporteSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: { type: String, required: true },
  categoria: { type: String, required: true },
  prioridad: {
    type: String,
    required: true,
    enum: ['BAJA', 'MEDIA', 'ALTA', 'CRITICA']
  },
  estado: {
    type: String,
    required: true,
    enum: ['PENDIENTE', 'EN_PROCESO', 'CORREGIDO', 'CERRADO'],
    default: 'PENDIENTE'
  },
  autor: {
    nombre: { type: String, required: true },
    email: { type: String, required: true },
    telefono: { type: String, default: '' }
  },
  ubicacion: { type: String, default: '' },
  imagenes: [{ type: String }],
  respuesta: { type: String, default: '' },
  administrador: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Reporte', reporteSchema);
