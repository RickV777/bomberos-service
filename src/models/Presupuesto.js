const mongoose = require('mongoose');

const partidaIngresoSchema = new mongoose.Schema({
  partida: { type: String, required: true },
  denominacion: { type: String, required: true },
  codificado: { type: Number, required: true, default: 0 },
  devengado: { type: Number, default: 0 },
  recaudado: { type: Number, default: 0 },
  saldoDevengar: { type: Number, default: 0 }
}, { timestamps: true });

const partidaGastoSchema = new mongoose.Schema({
  partida: { type: String, required: true },
  denominacion: { type: String, required: true },
  codificado: { type: Number, required: true, default: 0 },
  comprometido: { type: Number, default: 0 },
  devengado: { type: Number, default: 0 },
  pagado: { type: Number, default: 0 },
  saldoComprometer: { type: Number, default: 0 },
  saldoDevengar: { type: Number, default: 0 }
}, { timestamps: true });

const PartidaIngreso = mongoose.model('PartidaIngreso', partidaIngresoSchema);
const PartidaGasto = mongoose.model('PartidaGasto', partidaGastoSchema);

module.exports = { PartidaIngreso, PartidaGasto };
