const express = require('express');
const ConfigSitio = require('../models/ConfigSitio');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/config
router.get('/', async (req, res) => {
  try {
    let config = await ConfigSitio.findOne({ key: 'main' });
    if (!config) {
      config = await ConfigSitio.create({
        key: 'main',
        mision: 'Proteger la vida, los bienes y el medio ambiente de los habitantes del cantón Isidro Ayora.',
        vision: 'Ser una institución líder en la prevención y atención de emergencias a nivel provincial.',
        valores: ['Servicio', 'Disciplina', 'Honor', 'Abnegación', 'Compromiso'],
        direccion: 'Isidro Ayora, Guayas, Ecuador',
        telefono: '593-4-XXXXXXX',
        email: 'info@bomberos-isidro.gob.ec',
        redesSociales: { facebook: '', twitter: '', instagram: '', youtube: '' },
        coordenadas: { lat: -2.15, lng: -79.71 }
      });
    }
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener configuración' });
  }
});

// PUT /api/config
router.put('/', auth, authorize('SUPERADMIN'), async (req, res) => {
  try {
    const config = await ConfigSitio.findOneAndUpdate(
      { key: 'main' },
      req.body,
      { new: true, upsert: true, runValidators: true }
    );
    res.json(config);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar configuración', details: error.message });
  }
});

module.exports = router;
