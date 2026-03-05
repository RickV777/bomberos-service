const mongoose = require('mongoose');

const eventoSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  fecha: { type: String, required: true },
  fechaPublicacion: { type: String, default: '' },
  banner: { type: String, default: '' },
  categoria: { type: String, required: true },
  resumen: { type: String, required: true },
  cuerpo: { type: String, default: '' },
  galeria: [{ type: String }],
  autor: { type: String, required: true },
  publicado: { type: Boolean, default: false },
  destacado: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Evento', eventoSchema);
