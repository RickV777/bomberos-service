const mongoose = require('mongoose');

const configSitioSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'main' },
  mision: { type: String, default: '' },
  vision: { type: String, default: '' },
  valores: [{ type: String }],
  direccion: { type: String, default: '' },
  telefono: { type: String, default: '' },
  telefonoEmergencia: { type: String, default: '911' },
  lineaDirecta: { type: String, default: '' },
  email: { type: String, default: '' },
  redesSociales: {
    facebook: { type: String, default: '' },
    twitter: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' }
  },
  coordenadas: {
    lat: { type: Number, default: -2.15 },
    lng: { type: Number, default: -79.71 }
  }
}, { timestamps: true });

module.exports = mongoose.model('ConfigSitio', configSitioSchema);
